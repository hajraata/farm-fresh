const fs = require("fs");
const http = require("http");
const url = require("url");

//BLOCKING

/* const inputData = fs.readFileSync("./text/input.txt", "utf-8");
console.log(inputData);

const outputData = `This is what I am focusing on right now: ${inputData}.\Created On ${Date.now()}`;
fs.writeFileSync("./text/output.txt", outputData);
console.log("File Written!"); */

//NON-BLOCKING

/* fs.readFile("./text/start.txt", "utf-8", (err, data1) => {
  fs.readFile(`./text/${data1}.txt`, "utf-8", (err, data2) => {
    console.log(data2);
  });
});
console.log("Will read file"); */

////////////////////////////////////////////////

//SERVER

const replaceTemp = (temp, product) => {
  let output = temp.replace(/{%PRODUCTNAME%}/g, product.productName);
  output = output.replace(/{%IMAGE%}/g, product.image);
  output = output.replace(/{%PRICE%}/g, product.price);
  output = output.replace(/{%FROM%}/g, product.from);
  output = output.replace(/{%NUTRIENTS%}/g, product.nutrients);
  output = output.replace(/{%QUANTITY%}/g, product.quantity);
  output = output.replace(/{%DESCRIPTION%}/g, product.description);
  output = output.replace(/{%ID%}/g, product.id);

  if (!product.organic)
    output = output.replace(/{%NOT_ORGANIC%}/g, "not-organic");

  return output;
};

const tempOverview = fs.readFileSync(
  `${__dirname}/templates/overview.html`,
  "utf-8"
);
const tempProduct = fs.readFileSync(
  `${__dirname}/templates/product.html`,
  "utf-8"
);
const tempCard = fs.readFileSync(`${__dirname}/templates/card.html`, "utf-8");

const data = fs.readFileSync(`${__dirname}/dev-data/data.json`, "utf-8");
const dataObj = JSON.parse(data);

const server = http.createServer((req, res) => {
  const { query, pathname } = url.parse(req.url, true);
  const pathName = req.url;

  // overview page

  if (pathname === "/overview" || pathname === "/") {
    // Set the correct Content-Type header to tell the browser it's HTML
    res.writeHead(200, { "Content-Type": "text/html" });

    const cardsHtml = dataObj.map((el) => replaceTemp(tempCard, el)).join("");

    //console.log(cardsHtml);
    const output = tempOverview.replace("{%PRODUCTCARDS%}", cardsHtml);
    // Use res.end() to send the contents of the file
    res.end(output);
  }

  // product page
  else if (pathname === "/product") {
    res.writeHead(200, { "Content-Type": "text/html" });
    const product = dataObj[query.id];
    const output = replaceTemp(tempProduct, product);
    res.end(output);
  } else if (pathname === "/api") {
    res.writeHead(200, {
      "content-type": "application/json",
    });
    res.end(data);
  } else {
    res.writeHead(404, {
      "content-type": "text/html",
    });
    res.end("<h1>Page not found</h1>");
  }
});

server.listen(8000, "127.0.0.1", () => {
  console.log("Server is running...");
});
