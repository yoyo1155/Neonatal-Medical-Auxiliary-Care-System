'use strict';
module.exports = (sequelize, DataTypes) => {
	var Department = sequelize.define('Department', {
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

	Department.associate = function (models) {
		models.Department.hasMany( models.User , {foreignKey : {allowNull: false}} );//代表两个模型中一对多的关系.一般由一个模型定义直接创建:
	};

	return Department;
};