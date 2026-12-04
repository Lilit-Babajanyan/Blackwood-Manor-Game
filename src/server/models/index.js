import { User } from "./user.model.js";
import { DiscoveredClue } from "./discovered-clue.model.js";
User.hasMany(DiscoveredClue, { foreignKey: "userId", onDelete: "CASCADE" });
DiscoveredClue.belongsTo(User, { foreignKey: "userId" });
export { User, DiscoveredClue };
