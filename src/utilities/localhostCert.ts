import { execFileSync } from "child_process"
import fs from "fs"

const keyPath = "certs/localhost-key.pem"
const certPath = "certs/localhost.pem"

export const localhostCert = () => {
    if (!fs.existsSync(keyPath) || !fs.existsSync(certPath)) {
        fs.mkdirSync("certs", { recursive: true })
        execFileSync("openssl", [
            "req", "-x509",
            "-newkey", "rsa:2048",
            "-keyout", keyPath,
            "-out", certPath,
            "-days", "825",
            "-nodes",
            "-config", "certs/openssl.cnf",
        ])
    }

    return {
        key: fs.readFileSync(keyPath),
        cert: fs.readFileSync(certPath),
    }
}
