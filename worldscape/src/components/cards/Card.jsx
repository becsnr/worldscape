import styles from "./Card.module.css";
import { CSS } from "@dnd-kit/utilities";

import { DndContext, closestCenter, PointerSensor, TouchSensor, useSensor, useSensors } from "@dnd-kit/core";
import { SortableContext, horizontalListSortingStrategy, useSortable } from "@dnd-kit/sortable";

import AddButton from "../buttons/AddButton";
import CardMenu from "../buttons/CardMenu";
import useItemSelection from "../../hooks/useItemSelection";
import useItemOrganization from "../../hooks/useItemOrganization";

function SortableCover({ item, children, organizing }) {
    const { 
        attributes, listeners, setNodeRef, transform, transition 
    } = useSortable({ 
        id: item.id, disabled: !organizing 
    });

    const style = {
        transform: CSS.Transform.toString(transform), transition
    };

    const handleProps = {
        ...attributes,
        ...listeners
    };

    return (
        <div ref={setNodeRef} style={style}>
            {children(handleProps)}
        </div>
    )
}

function Card({ title, items, tipo, onDelete, onUpdateOrder, onAdd, expanded = false }) {
    // para selecionar e remover item da estante
    const {
        selectingItem,
        selectingItemIds,
        startSelection,
        toggleItem,
        cancelSelection,
        removeSelectedItems
    } = useItemSelection();

    // para mover item na estante
    const {
        organizing,
        orderedItems,
        startOrganizing,
        handleDragEnd,
        cancelOrganizing,
        saveOrganizing
    } = useItemOrganization(items);

    const sensors = useSensors(
        useSensor(PointerSensor, { // detecta o movimento com mouse
            activationConstraint: {
                distance: 5
            }
        }),
        useSensor(TouchSensor, { // detecta o movimento com o dedo na tela
            activationConstraint: {
                delay: 200,
                tolerance: 5
            }
        })
    );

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
                        onStartSelecting={() => {
                            cancelOrganizing();
                            startSelection();
                        }}
                        onStartOrganizing={() => {
                            cancelSelection();
                            startOrganizing();
                        }}
                    />
                </div>
            </div> 

            <DndContext
                sensors={sensors}
                collisionDetection={closestCenter}
                onDragEnd={handleDragEnd}
            >
                <SortableContext
                    items={orderedItems.map(item => item.id)}
                    strategy={horizontalListSortingStrategy}
                >
                    <div className={styles.coverContainer}>
                        {orderedItems?.map((item) => (
                            item.image ? (
                                <SortableCover 
                                    key={item.id}
                                    item={item}
                                    organizing={organizing}
                                >
                                    {(handleProps) => (
                                        <div 
                                            className={styles.covers} 
                                            key={item.id ?? item.title}
                                            onClick={() => {
                                                if (!selectingItem) return;

                                                toggleItem(item.id);
                                            }} 
                                        >
                                            <img
                                                src={item.image}
                                                alt={item.title}
                                                style={{
                                                    outline: selectingItemIds.includes(item.id) ? "3px solid #8a67d8" : "none"
                                                }}
                                            />

                                            {selectingItem && (
                                                <div 
                                                    className={styles.removeHandle}
                                                    onClick={(event) => {
                                                        event.stopPropagation();

                                                        toggleItem(item.id);
                                                    }}
                                                >
                                                    x
                                                </div>
                                            )}

                                            {organizing && (
                                                <div 
                                                    className={styles.dragHandle}
                                                    {...handleProps}
                                                >
                                                    ☰
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </SortableCover>
                            ) : (
                                <p 
                                    key={item.id ?? item.titulo}
                                    onClick={() => {
                                        if (!selectingItem) return;

                                        toggleItem(item.id);
                                    }}
                                    style={{
                                        outline: selectingItemIds.includes(item.id) ? "3px solid #8a67d8" : "none"
                                    }}
                                >
                                    {item.titulo || item.title}
                                </p>
                            )
                        ))}
                    </div>
                </SortableContext>
            </DndContext>

            {selectingItem && (
                <div className={styles.selectionActions}>
                    <button 
                        className={styles.cancelButton}
                        onClick={cancelSelection}>
                        Cancelar
                    </button>

                    <button 
                        className={styles.removeButton}
                        disabled={selectingItemIds.length === 0}
                        onClick={() => removeSelectedItems(onDelete)}
                    >
                        Remover
                    </button>
                </div>
            )}

            {organizing && (
                <div className={styles.selectionActions}>
                    <button 
                        className={styles.cancelButton}
                        onClick={cancelOrganizing}
                    >
                        Cancelar
                    </button>

                    <button 
                        className={styles.saveButton}
                        onClick={() => saveOrganizing(onUpdateOrder)}
                    >
                        Salvar
                    </button>
                </div>
            )}
        </div>
    )
}

export default Card;