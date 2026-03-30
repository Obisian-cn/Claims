import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../../config/database';
import { Claim } from './claim.model';
import { User } from '../user/user.model';

export class ClaimTimeline extends Model {
  declare public id: number;
  declare public claimId: string;
  declare public action: string;
  declare public performedBy: number;
}

ClaimTimeline.init(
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
    action: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    performedBy: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: User,
        key: 'id',
      },
    },
  },
  {
    sequelize,
    modelName: 'ClaimTimeline',
  }
);

Claim.hasMany(ClaimTimeline, { as: 'timeline', foreignKey: 'claimId' });
ClaimTimeline.belongsTo(Claim, { foreignKey: 'claimId' });
User.hasMany(ClaimTimeline, { foreignKey: 'performedBy' });
ClaimTimeline.belongsTo(User, { as: 'performer', foreignKey: 'performedBy' });
