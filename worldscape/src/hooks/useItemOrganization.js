import { useState } from "react";
import { arrayMove } from "@dnd-kit/sortable";

function useItemOrganization(items) {
    // para organizar a ordem
    const [organizing, setOrganizing] = useState(false);

    // para guardar a ordem q esta sendo editada
    const [orderedItems, setOrderedItems] = useState(items);

    // guardar a ordem anterior p/ poder cancelar
    const [originalItems, setOriginalItems] = useState(items);

    // iniciar organização
    function startOrganizing() {
        setOriginalItems(orderedItems); // guarda a ordem atual
        setOrderedItems(items);
        setOrganizing(true); // ativa o modo de organização
    }

    function handleDragEnd(event) {
        // items envolvidos no arraste
        const { active, over } = event;
        // active: item que o usuário está arrastando.
        // over: item sobre o qual ele soltou a capa.

        // verifica se precisa alterar alguma coisa
        if (!over || active.id === over.id) return;

        // descobre a posição original do item
        const oldIndex = orderedItems.findIndex(
            item => item.id === active.id
        );

        // descobre a posição onde ele foi solto
        const newIndex = orderedItems.findIndex(
            item => item.id === over.id
        );

        console.log({
            activeId: active.id,
            overId: over.id,
            oldIndex,
            newIndex
        });

        const newItems = arrayMove(orderedItems, oldIndex, newIndex);

        // atualiza o estado temporário
        setOrderedItems(newItems);
    }

    function cancelOrganizing() {
        // recupera a ordem anterior
        setOrderedItems(originalItems);

        // encerra o modo de organização
        setOrganizing(false);
    }

    async function saveOrganizing(onUpdateOrder) {
        // salva a nova ordem dos itens no banco de dados
        await onUpdateOrder(orderedItems.map(item => item.id));

        // atualiza a ordem original com a nova ordem salva
        setOriginalItems(orderedItems);

        // encerra o modo de organização
        setOrganizing(false);
    }

    return {
        organizing,
        orderedItems: organizing ? orderedItems : items,
        startOrganizing,
        handleDragEnd,
        cancelOrganizing,
        saveOrganizing
    }
}

export default useItemOrganization;