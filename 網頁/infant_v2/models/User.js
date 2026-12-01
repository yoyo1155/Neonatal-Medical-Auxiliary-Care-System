'use strict';
module.exports = (sequelize, DataTypes) => { //model.exports可以將 javascript裡任何型別的宣告，變成一個模組，供其他的應用程式或模組使用。
	var User = sequelize.define('User', { // Sequelize 是一款 ORM 框架
		id : {
			type: DataTypes.INTEGER,
			autoIncrement: true, //自動增加
			primaryKey: true
		},
		acct : {
			type: DataTypes.STRING,
			allowNull: false,
		},
		pw : {
			type: DataTypes.STRING,
			allowNull: false,
		},
		email : {
			type: DataTypes.STRING,
			allowNull: false,
		},
		name : {
			type: DataTypes.STRING,
			allowNull: true,
		},
		age : {
			type: DataTypes.STRING,
			allowNull: true,
		},
		sex : {
			type: DataTypes.BOOLEAN, //男女
			allowNull: false,
			defaultValue : true,
		},
		pic : {
			type: DataTypes.STRING(500),
			allowNull: true,
		},
		introduction : {
			type: DataTypes.STRING(1000),
			allowNull: true,
		},
		disable : {
			type: DataTypes.BOOLEAN, //胸腔內外科
			allowNull: false,
			defaultValue : false,
		}
	}, {
		timestamps: true, //時間戳
		freezeTableName: true//强制資料表名称等于模型名称
	});

	User.associate = function (models) { //Associations 資料庫關聯
		//  在這裡設定資料庫關聯
		models.User.belongsTo( models.Department );// 博士/碩士
		models.User.belongsTo( models.Degree ); //來定義 hasOne 的反向關聯 胸腔內/外科
		models.User.hasMany( models.Patient ); // 將兩個 table 進行關聯
	};

	return User;
};