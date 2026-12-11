import useItemSelection from "./useItemSelection";
import useItemOrganization from "./useItemOrganization";

function useMediaActions(items, onDelete, onUpdateOrder) {
    const selection = useItemSelection();

    const organization = useItemOrganization(items);

    // inicia a seleção e encerra a organização
    function startSelecting() {
        organization.cancelOrganizing();
        selection.startSelection();
    }

    // inicia a organização e encerra a seleção
    function startOrganizing() {
        selection.cancelSelection();
        organization.startOrganizing();
    }

    return {
        ...selection,
        ...organization,

        startSelecting,
        startOrganizing,

        // conecta a remoção à função recebida da página
        removeSelectedItems: () => selection.removeSelectedItems(onDelete),

        // conecta a organização à função recebida da página
        saveOrganizing: () => organization.saveOrganizing(onUpdateOrder)
    };
}

export default useMediaActions;