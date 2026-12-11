// responsável por:
// - Configurar o arrastar e soltar.
// - Renderizar os itens com SortableCover.
// - Controlar a seleção visual.
// - Exibir os botões de remover e arrastar.
// - Mostrar imagens ou conteúdo textual.

// O que cada propriedade representa:
// - items -> lista de livros, filmes, séries etc.
// - sensors -> configurações de interação do arrastar e soltar.
// - organizing -> informa se o modo de organização está ativo.
// - selectingItem -> informa se o modo de remoção está ativo.
// - selectingItemIds -> IDs dos itens selecionados.
// - onToggleItem -> seleciona ou desseleciona um item.
// - onDragEnd -> executa a lógica quando terminamos de arrastar.

import styles from "./SortableMediaGrid.module.css";

import { DndContext, closestCenter } from "@dnd-kit/core";
import { SortableContext, horizontalListSortingStrategy } from "@dnd-kit/sortable";

import SortableCover from "./SortableCover";

function SortableMediaGrid({
    items,
    sensors,
    organizing,
    selectingItem,
    selectingItemIds,
    onToggleItem,
    onDragEnd,
    containerClass,
    cardClass,
    textCardClass
}) {
    return (
        // DndContext: envolve toda a área onde o arraste acontece
        // sensors: controla como o usuário inicia o arraste, seja com mouse ou toque
        // onDragEnd: recebe o evento quando o usuário solta o item
        <DndContext
            sensors={sensors} 
            collisionDetection={closestCenter}
            onDragEnd={onDragEnd} 
        >
            {/* // SortableContext: recebe os IDs dos itens para saber quais podem ser reorganizados 
            // strategy: mantém a organização na horizontal */}
            <SortableContext
                items={items.map(item => item.id)}
                strategy={horizontalListSortingStrategy}
            >
                <div className={containerClass}>
                    {/* // map: percorre todos os itens da estante 
                    // SortableCover: transforma cada item em um elemento que pode ser arrastado 
                    // organizing: informa se o arraste está habilitado */}
                    {items?.map((item) => (
                        <SortableCover 
                            key={item.id}
                            item={item}
                            organizing={organizing}
                        >
                            {/* handleProps: contém todas as propriedades necessárias para o botão de arrastar */}
                            {(handleProps) => ( 
                                <div
                                    className={item.image ? cardClass : textCardClass}
                                    style={{
                                        outline: selectingItemIds.includes(item.id) ? "3px solid #8a67d8" : "none"
                                    }}
                                    onClick={() => {
                                        if (!selectingItem) return;

                                        onToggleItem(item.id);
                                    }}
                                >
                                    {item.image ? (
                                        <img src={item.image} alt={item.title} />
                                    ): (
                                        <>
                                            <p>
                                                {item.titulo || item.title}
                                            </p>
                                            {item.author && <span>{item.author}</span>}
                                        </>
                                    )} 

                                    {selectingItem && (
                                        <div
                                            className={styles.removeHandle}
                                            onClick={(event) => {
                                                event.stopPropagation(); // impede que o click no x tbm acione o onClick do card
                                                onToggleItem(item.id); // seleciona ou desseleciona o item para remoção
                                            }}
                                        >
                                            x
                                        </div>
                                    )}

                                    {/* //organizing: exibe o botão de arrastar somente qnd o modo de organização está ativo 
                                    //...handleProps: passa para o botão as propriedades necessárias para iniciar e controlar o arraste*/}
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
                    ))}
                </div>
            </SortableContext>
        </DndContext>
    )
}

export default SortableMediaGrid;