import styles from "./Card.module.css";

import AddButton from "../buttons/AddButton";
import CardMenu from "../buttons/CardMenu";

import useMediaActions from "../../hooks/useMediaActions";
import useDragSensors from "../../hooks/useDragSensors";

import SortableMediaGrid from "../media/SortableMediaGrid";
import MediaActions from "../media/MediaActions";

function Card({ title, items, tipo, onDelete, onUpdateOrder, onAdd, expanded = false }) {
    const {
        selectingItem,
        selectingItemIds,
        startSelecting,
        toggleItem,
        cancelSelection,
        removeSelectedItems,
        organizing,
        orderedItems,
        startOrganizing,
        handleDragEnd,
        cancelOrganizing,
        saveOrganizing
    } = useMediaActions(items, onDelete, onUpdateOrder);

    const sensors = useDragSensors();

    return (
        <div className={`${styles.card} ${expanded ? styles.expanded : ""} ${selectingItem || organizing ? styles.selecting : ""}`} >
            <div className={styles.header}>
                <h3>{title}</h3>

                <div className={styles.cardButtons}>
                    <AddButton onClick={onAdd} />
                    <CardMenu 
                        tipo={tipo} 
                        title={title} 
                        items={items} 
                        expanded={expanded}
                        onStartSelecting={startSelecting}
                        onStartOrganizing={startOrganizing}
                    />
                </div>
            </div> 

            <SortableMediaGrid 
                items={orderedItems}
                sensors={sensors}
                organizing={organizing}
                selectingItem={selectingItem}
                selectingItemIds={selectingItemIds}
                onToggleItem={toggleItem}
                onDragEnd={handleDragEnd}
                containerClass={styles.coverContainer}
                cardClass={styles.covers}
                textCardClass={styles.covers}
            />

            <MediaActions 
                selectingItem={selectingItem}
                selectingItemIds={selectingItemIds}
                onCancelSelection={cancelSelection}
                onDeleteSelected={removeSelectedItems}
                organizing={organizing}
                onCancelOrganizing={cancelOrganizing}
                onSaveOrganizing={saveOrganizing}
            />
        </div>
    )
}

export default Card;