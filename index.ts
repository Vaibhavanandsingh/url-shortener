import http from "http"
import https from "https"
import net from "net"
import app from "./src/app"
import { port } from "./src/secrets"
import { localhostCert } from "./src/utilities/localhostCert"

if (typeof Bun !== "undefined") {
    console.log("This server has to run on node so http and https can share the port. Use: bun run dev")
    process.exit(1)
}

const httpServer = http.createServer(app)
const httpsServer = https.createServer(localhostCert(), app)

// WhatsApp opens the short link as https. Same port answers both.
const server = net.createServer((socket) => {
    socket.once("data", (chunk) => {
        const first = chunk[0]
        socket.pause()
        socket.unshift(chunk)

        if (first === 22) {
            httpsServer.emit("connection", socket)
        } else {
            httpServer.emit("connection", socket)
        }

        process.nextTick(() => socket.resume())
    })
})

server.listen(port, () => {
    console.log("Listening on port " + port)
})
