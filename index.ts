import app from "./src/app"
import { port } from "./src/secrets"

app.listen(port, () => {
    console.log("Listening on port " + port)
})
