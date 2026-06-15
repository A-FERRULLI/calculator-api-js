const http = require("http");

/**  
 * Sends an HTTP request to a test server instance.  
 * @param {http.Server} server - The server instance already listening  
 * @param {string} path - Path + query string  
 * @param {string} method - HTTP Method (default: "GET")  
 * @returns {Promise<{status: number, headers: any, body: any, duration: number}>}  
 */  
function request(server, path, method = "GET") {  
  return new Promise((resolve, reject) => {  
    const addr = server.address();  
    const start = Date.now();  
    const req = http.request(  
      {   
        hostname: "127.0.0.1",   
        port: addr.port,   
        path,   
        method   
      },  
      (res) => {  
        let data = "";  
        res.on("data", (chunk) => { data += chunk; });  
        res.on("end", () => {
          let parsedBody = null;
          if (data) {
            try {
              parsedBody = JSON.parse(data);
            } catch {
              parsedBody = data;
            }
          }
          resolve({  
            status: res.statusCode,  
            headers: res.headers,  
            body: parsedBody,  
            duration: Date.now() - start,  
          });
        });  
      }  
    );  
    req.on("error", reject);  
    req.end();  
  });  
}

module.exports = { request };
