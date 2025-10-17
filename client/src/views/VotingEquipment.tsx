import VotingEquipmentStateChoropleth from "../components/VotingEquipment/VotingEquipmentStateChoropleth";
import VotingEquipmentStateTable from "../components/VotingEquipment/VotingEquipmentStateTable";

const VotingEquipment = () => (
	<div className="h-full w-full grid gap-4 p-4 grid-cols-1 md:grid-cols-2 overflow-auto">
		<VotingEquipmentStateChoropleth />
		<VotingEquipmentStateTable />
	</div>
);

export default VotingEquipment;
