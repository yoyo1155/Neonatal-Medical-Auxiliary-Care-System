'use strict';
//sequelize-cli 的重點。透過這段程式碼，幫你管理的幾個部份，成為 MVC 的 M

//資料庫連線設定 config.json
//還有 Models 的內容 models/index.js
var fs        = require('fs'); //fs 模組 -存取本機檔案
var path      = require('path');//path 模块提供了一些用于处理文件路径的小工具，我们可以通过以下方式引入该模块：
var Sequelize = require('sequelize');
var basename  = path.basename(__filename);
var env       = process.env.NODE_ENV || 'development';
var config    = require(__dirname + '/../config/config.json')[env]; //儲存連線資訊的設定檔
var db        = {};

//連線設定。引入的 config.json 存成變數 config 並在這此使用它。
if (config.use_env_variable) {
  var sequelize = new Sequelize(process.env[config.use_env_variable], config);
} else {
  var sequelize = new Sequelize(config.database, config.username, config.password, config);
}

//require 將相同目錄底下的 .js 以 model.name 當索引值放到 db 物件中。
//執行每一個 model 的 「define」將 資料表與 js 對應上
fs
  .readdirSync(__dirname)
  .filter(file => {
    return (file.indexOf('.') !== 0) && (file !== basename) && (file.slice(-3) === '.js');
  })
  .forEach(file => {
      console.log("載入DB:"+path.join(__dirname, file)); //會顯示字串和變數
    var model = require(path.join(__dirname, file))(sequelize,  Sequelize.DataTypes);//sequelize.import(path.join(__dirname, file));
    db[model.name] = model;
  });

//用來執行 db 物件裡的每一個 .associate method

Object.keys(db).forEach(modelName => {
  if (db[modelName].associate) {
    db[modelName].associate(db);
  }
});

//將全域的物件與類別，也放進 db 物件中。
//將所有關於 MVC 的 M 都收斂在 db 裡
db.sequelize = sequelize;
db.Sequelize = Sequelize;

module.exports = db;