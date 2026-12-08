const tokenKey = "token"
const usernameKey = "username"
const selectedKey = "selectedLinkId"

const authSection = document.querySelector("#auth")
const appSection = document.querySelector("#app")
const logoutButton = document.querySelector("#logout")
const messageEl = document.querySelector("#message")
const statsEl = document.querySelector("#stats")
const daysEl = document.querySelector("#days")
const linksEl = document.querySelector("#links")
const detailEl = document.querySelector("#detail")
const detailTitle = document.querySelector("#detail-title")
const clickList = document.querySelector("#click-list")

let selectedId = null

function rememberSelection(id) {
    selectedId = id
    if (id) sessionStorage.setItem(selectedKey, String(id))
    else sessionStorage.removeItem(selectedKey)
}

function token() {
    return localStorage.getItem(tokenKey)
}

function showMessage(text) {
    messageEl.hidden = !text
    messageEl.textContent = text || ""
}

async function api(path, options) {
    const headers = { "Content-Type": "application/json" }
    if (token()) headers.Authorization = "Bearer " + token()

    const response = await fetch(path, {
        method: options && options.method ? options.method : "GET",
        headers,
        body: options && options.body ? JSON.stringify(options.body) : undefined,
    })

    const data = await response.json().catch(() => ({}))

    if (!response.ok || data.success === false) {
        throw new Error(data.message || "Request failed")
    }

    return data
}

function shortUrl(code) {
    return location.origin + "/" + code
}

function formatWhen(value) {
    if (!value) return "never"
    const date = new Date(value)
    return date.toLocaleString()
}

function showLoggedIn(isIn) {
    authSection.hidden = isIn
    appSection.hidden = !isIn
    logoutButton.hidden = !isIn
}

async function loadDashboard() {
    if (!selectedId) {
        const saved = Number(sessionStorage.getItem(selectedKey))
        if (Number.isInteger(saved) && saved > 0) selectedId = saved
    }

    const [statsRes, linksRes] = await Promise.all([
        api("/stats"),
        api("/links"),
    ])

    const stats = statsRes.stats
    statsEl.innerHTML = ""

    const cards = [
        ["Links", stats.totalLinks],
        ["Clicks", stats.totalClicks],
        ["Today", stats.clicksToday],
    ]

    for (const [label, value] of cards) {
        const card = document.createElement("div")
        card.className = "stat"
        card.innerHTML = "<b>" + value + "</b><span>" + label + "</span>"
        statsEl.appendChild(card)
    }

    const maxClicks = Math.max(1, ...stats.clicksByDay.map((row) => row.clicks))
    daysEl.innerHTML = ""

    for (const row of stats.clicksByDay) {
        const line = document.createElement("div")
        line.className = "day"
        const width = Math.round((row.clicks / maxClicks) * 100)
        line.innerHTML =
            "<span>" + row.day + "</span>" +
            "<div class='bar'><div style='width:" + width + "%'></div></div>" +
            "<span>" + row.clicks + "</span>"
        daysEl.appendChild(line)
    }

    linksEl.innerHTML = ""

    if (linksRes.links.length === 0) {
        const row = document.createElement("tr")
        row.innerHTML = "<td colspan='4' class='muted'>No links yet.</td>"
        linksEl.appendChild(row)
        detailEl.hidden = true
        return
    }

    for (const link of linksRes.links) {
        const row = document.createElement("tr")
        if (link.id === selectedId) row.className = "selected"

        const short = document.createElement("td")
        const anchor = document.createElement("a")
        anchor.href = shortUrl(link.code)
        anchor.target = "_blank"
        anchor.rel = "noreferrer"
        anchor.textContent = "/" + link.code
        short.appendChild(anchor)
        if (link.title) {
            const title = document.createElement("div")
            title.className = "muted"
            title.textContent = link.title
            short.appendChild(title)
        }

        const original = document.createElement("td")
        original.className = "original"
        original.textContent = link.url
        original.title = link.url

        const clicks = document.createElement("td")
        clicks.textContent = String(link.clicks)
        const last = document.createElement("div")
        last.className = "muted"
        last.textContent = formatWhen(link.lastClickedAt)
        clicks.appendChild(last)

        const actions = document.createElement("td")
        actions.className = "row-actions"

        const copy = document.createElement("button")
        copy.type = "button"
        copy.className = "ghost"
        copy.textContent = "Copy"
        copy.addEventListener("click", async (event) => {
            event.stopPropagation()
            const url = shortUrl(link.code)
            try {
                await navigator.clipboard.writeText(url)
                showMessage("Copied " + url)
            } catch {
                showMessage(url)
            }
        })

        const remove = document.createElement("button")
        remove.type = "button"
        remove.className = "ghost"
        remove.textContent = "Delete"
        remove.addEventListener("click", async (event) => {
            event.stopPropagation()
            if (!confirm("Delete /" + link.code + "?")) return
            try {
                await api("/links/" + link.id, { method: "DELETE" })
                if (selectedId === link.id) rememberSelection(null)
                showMessage("Deleted /" + link.code)
                await loadDashboard()
            } catch (error) {
                showMessage(error.message)
            }
        })

        const activity = document.createElement("button")
        activity.type = "button"
        activity.className = "ghost"
        activity.dataset.role = "activity"
        activity.dataset.linkId = String(link.id)
        activity.textContent = link.id === selectedId ? "Hide activity" : "Show activity"
        activity.addEventListener("click", (event) => {
            event.stopPropagation()
            if (selectedId === link.id) hideActivity()
            else showActivity(link, row)
        })

        actions.append(copy, activity, remove)
        row.append(short, original, clicks, actions)

        row.addEventListener("click", () => {
            showActivity(link, row)
        })

        linksEl.appendChild(row)
    }

    const open = linksRes.links.find((link) => link.id === selectedId)
    if (open) {
        loadDetail(open)
    } else {
        rememberSelection(null)
        detailEl.hidden = true
    }
}

function labelActivityButtons() {
    for (const button of linksEl.querySelectorAll("[data-role=activity]")) {
        const id = Number(button.dataset.linkId)
        button.textContent = id === selectedId ? "Hide activity" : "Show activity"
    }
}

function hideActivity() {
    rememberSelection(null)
    detailEl.hidden = true
    clickList.innerHTML = ""
    for (const row of linksEl.querySelectorAll("tr")) row.classList.remove("selected")
    labelActivityButtons()
}

function showActivity(link, row) {
    rememberSelection(link.id)
    loadDetail(link)
    for (const other of linksEl.querySelectorAll("tr")) other.classList.remove("selected")
    if (row) row.classList.add("selected")
    labelActivityButtons()
}

function activityLine(label, value) {
    const line = document.createElement("div")
    line.className = "activity-line"
    const name = document.createElement("span")
    name.className = "muted"
    name.textContent = label
    line.append(name, document.createTextNode(" " + (value || "none")))
    return line
}

async function loadDetail(link) {
    detailEl.hidden = false
    detailTitle.textContent = "Activity for /" + link.code
    clickList.innerHTML = "<li class='muted'>Loading...</li>"

    try {
        const data = await api("/links/" + link.id)
        clickList.innerHTML = ""

        if (data.clicks.length === 0) {
            clickList.innerHTML = "<li class='muted'>No clicks yet.</li>"
            return
        }

        for (const click of data.clicks) {
            const item = document.createElement("li")
            item.append(
                activityLine("Time", formatWhen(click.clickedAt)),
                activityLine("IP", click.ip),
                activityLine("Referrer", click.referrer),
                activityLine("User agent", click.userAgent),
            )
            clickList.appendChild(item)
        }
    } catch (error) {
        clickList.innerHTML = ""
        const item = document.createElement("li")
        item.textContent = error.message
        clickList.appendChild(item)
    }
}

async function onAuth(event, path) {
    event.preventDefault()
    showMessage("")
    const form = new FormData(event.target)

    try {
        const data = await api(path, {
            method: "POST",
            body: {
                username: form.get("username"),
                password: form.get("password"),
            },
        })
        localStorage.setItem(tokenKey, data.token)
        localStorage.setItem(usernameKey, data.username)
        event.target.reset()
        showLoggedIn(true)
        await loadDashboard()
    } catch (error) {
        showMessage(error.message)
    }
}

document.querySelector("#signup-form").addEventListener("submit", (event) => onAuth(event, "/signup"))
document.querySelector("#signin-form").addEventListener("submit", (event) => onAuth(event, "/signin"))

document.querySelector("#link-form").addEventListener("submit", async (event) => {
    event.preventDefault()
    showMessage("")
    const form = new FormData(event.target)
    const body = { url: form.get("url") }
    const title = String(form.get("title") || "").trim()
    const code = String(form.get("code") || "").trim()
    if (title) body.title = title
    if (code) body.code = code

    try {
        const data = await api("/links", { method: "POST", body })
        event.target.reset()
        showMessage("Short link " + shortUrl(data.link.code))
        await loadDashboard()
    } catch (error) {
        showMessage(error.message)
    }
})

document.querySelector("#refresh-activity").addEventListener("click", () => {
    if (!selectedId) return
    loadDashboard()
})

logoutButton.addEventListener("click", () => {
    localStorage.removeItem(tokenKey)
    localStorage.removeItem(usernameKey)
    rememberSelection(null)
    showMessage("")
    showLoggedIn(false)
})

if (token()) {
    showLoggedIn(true)
    loadDashboard().catch((error) => {
        localStorage.removeItem(tokenKey)
        showLoggedIn(false)
        showMessage(error.message)
    })
}
