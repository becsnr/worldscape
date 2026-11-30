import { useState } from "react";

function useItemSelection() {
    const [selectingItem, setSelectingItem] = useState(false);
    const [selectingItemIds, setSelectingItemIds] = useState([]);

    // iniciar
    function startSelection() {
        setSelectingItem(true); // ativa o modo de seleção
        setSelectingItemIds([]); // começa com uma lista vazia
    }

    // recebe o id do item selecionado
    function toggleItem(id) { 
        setSelectingItemIds(prev =>
            prev.includes(id) // verifica se o item ja esta selecionado
                ? prev.filter(itemId => itemId !== id)
                : [...prev, id]
        );
    }

    // cancelar seleção do item
    function cancelSelection() {
        setSelectingItem(false);
        setSelectingItemIds([]);
    }
    
    // remover items selecionados
    async function removeSelectedItems(onDelete) {
        const confirm = window.confirm(
            `Tem certeza de que deseja remover ${selectingItemIds.length} itens da estante?`
        );

        if (!confirm) return;

        for (const id of selectingItemIds) {
            await onDelete(id);
        }

        cancelSelection();
    }

    return {
        selectingItem,
        selectingItemIds,
        startSelection,
        toggleItem,
        cancelSelection,
        removeSelectedItems
    };
}

export default useItemSelection;