'use strict';
module.exports = (sequelize, DataTypes) => {
	var Degree = sequelize.define('Degree', {
		id : {
			type: DataTypes.INTEGER,
			autoIncrement: true,
			primaryKey: true
		},
		name : {
			type: DataTypes.STRING(50),
			allowNull: false,//不允許為null
		}
	}, {
		timestamps: false,
		freezeTableName: true,
	});

	Degree.associate = function (models) {
		models.Degree.hasMany( models.User , {foreignKey : {allowNull: false}} );//hasMany 用於一對多，會預設對方表單有關聯自己 id 的外鍵來做查詢。
		// id為PK
	};

	return Degree;
};