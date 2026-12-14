import styles from "./MediaPage.module.css";

import useDragSensors from "../hooks/useDragSensors";
import SortableMediaGrid from "./media/SortableMediaGrid";
import MediaActions from "./media/MediaActions";

function MediaPage({ items, selectingItem, selectingItemIds, organizing, onToggleItem, onDeleteSelected, onCancelSelection, onDragEnd, onCancelOrganizing, onSaveOrganizing }) {
    
    const sensors = useDragSensors();

    return (
        <div className={`${styles.mediaPage} ${organizing ? styles.organizing : ""}`}>
            <SortableMediaGrid 
                items={items}
                sensors={sensors}
                organizing={organizing}
                selectingItem={selectingItem}
                selectingItemIds={selectingItemIds}
                onToggleItem={onToggleItem}
                onDragEnd={onDragEnd}
                containerClass={styles.mediaCover}
                cardClass={styles.mediaCard}
                textCardClass={styles.mediaTextCard}
            />

            <div className={organizing || selectingItem ? styles.fixedActions : ""}>
                <MediaActions
                    selectingItem={selectingItem}
                    selectingItemIds={selectingItemIds}
                    onCancelSelection={onCancelSelection}
                    onDeleteSelected={onDeleteSelected}
                    organizing={organizing}
                    onCancelOrganizing={onCancelOrganizing}
                    onSaveOrganizing={onSaveOrganizing}
                />
            </div>
        </div>
    )
}

export default MediaPage;