import { useState } from "react";
import { useOutletContext } from "react-router-dom";

import MediaPage from "../components/MediaPage";
import FilterHeader from "../components/filters/FilterHeader";
import SearchModal from "../components/SearchModal";
import useMediaActions from "../hooks/useMediaActions";

function Movies() {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const { items, refreshItems, handleDeleteItem, handleUpdateOrder } = useOutletContext();
    const movies = items
        .filter((item) => item.tipo === "filme")
        .map((item) => ({
            ...item,
            title: item.titulo,
            author: item.autor
        }));

    const {
        selectingItem,
        selectingItemIds,
        toggleItem,
        cancelSelection,
        removeSelectedItems,
        organizing,
        orderedItems,
        handleDragEnd,
        cancelOrganizing,
        saveOrganizing,
        startSelecting,
        startOrganizing
    } = useMediaActions(movies, handleDeleteItem, handleUpdateOrder);

    return (
        <section>
            <FilterHeader 
                onAddClick={() => setIsModalOpen(true)} 
                onStartSelecting={startSelecting}
                onStartOrganizing={startOrganizing}
            />

            <MediaPage 
                items={orderedItems} 
                selectingItem={selectingItem}
                selectingItemIds={selectingItemIds}
                organizing={organizing}
                onToggleItem={toggleItem}
                onDeleteSelected={removeSelectedItems}
                onCancelSelection={cancelSelection}
                onDragEnd={handleDragEnd}
                onCancelOrganizing={cancelOrganizing}
                onSaveOrganizing={saveOrganizing}
            />

            {isModalOpen && (
                <SearchModal 
                    tipo="filme"
                    onClose={() => setIsModalOpen(false)}
                    onItemAdded={refreshItems}
                />
            )}

        </section>
    )
}

export default Movies