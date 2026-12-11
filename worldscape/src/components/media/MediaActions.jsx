import styles from "./MediaActions.module.css";

// selectingItem -> Informa se está no modo de seleção
// selectingItemIds -> Guarda os IDs selecionados
// onCancelSelection -> Cancela a seleção
// onDeleteSelected -> Remove os itens selecionados
// organizing -> Informa se está no modo de organização
// onCancelOrganizing -> Cancela a organização
// onSaveOrganizing -> Salva a nova ordem

function MediaActions({
    selectingItem,
    selectingItemIds,
    onCancelSelection,
    onDeleteSelected,
    organizing,
    onCancelOrganizing,
    onSaveOrganizing
}) {
    return (
        <>
            {/* só mostra os botões qnd o modo de seleção está ativo */}
            {selectingItem && (
                <div className={styles.selectionActions}>
                    <button 
                        className={styles.cancelButton}
                        onClick={onCancelSelection}>
                        Cancelar
                    </button>

                    <button 
                        className={styles.removeButton}
                        disabled={selectingItemIds.length === 0}
                        onClick={onDeleteSelected}
                    >
                        Remover
                    </button>
                </div>
            )}

            {/* só mostra os botões qnd o modo de organização está ativo */}
            {organizing && (
                <div className={styles.selectionActions}>
                    <button 
                        className={styles.cancelButton}
                        onClick={onCancelOrganizing}
                    >
                        Cancelar
                    </button>

                    <button 
                        className={styles.saveButton}
                        onClick={onSaveOrganizing}
                    >
                        Salvar
                    </button>
                </div>
            )}
        </>
    )
}

export default MediaActions;