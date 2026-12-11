// import styles from "./Books.module.css";
import { useState } from "react";
import { useOutletContext } from "react-router-dom";

import MediaPage from "../components/MediaPage";
import FilterHeader from "../components/filters/FilterHeader";
import SearchModal from "../components/SearchModal";
import useMediaActions from "../hooks/useMediaActions";

function Books() {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const { items, refreshItems, handleDeleteItem, handleUpdateOrder } = useOutletContext();
    const books = items
        .filter((item) => item.tipo === "livro")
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
    } = useMediaActions(books, handleDeleteItem, handleUpdateOrder);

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
                    tipo="livro"
                    onClose={() => setIsModalOpen(false)}
                    onItemAdded={refreshItems}
                />
            )}
        </section>
    );
}

export default Books;