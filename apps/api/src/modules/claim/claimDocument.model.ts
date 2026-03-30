import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../../config/database';
import { Claim } from './claim.model';

export class ClaimDocument extends Model {
  declare public id: number;
  declare public claimId: string;
  declare public fileUrl: string;
  declare public fileType: string;
  declare public documentCategory: string | null;
}

ClaimDocument.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    claimId: {
      type: DataTypes.STRING,
      allowNull: false,
      references: {
        model: Claim,
        key: 'id',
      },
      onDelete: 'CASCADE',
    },
    fileUrl: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    fileType: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    documentCategory: {
      type: DataTypes.STRING,
      allowNull: true,
    },
  },
  {
    sequelize,
    modelName: 'ClaimDocument',
  }
);

Claim.hasMany(ClaimDocument, { as: 'documents', foreignKey: 'claimId' });
ClaimDocument.belongsTo(Claim, { foreignKey: 'claimId' });
