import { CSS } from "@dnd-kit/utilities";
import { useSortable } from "@dnd-kit/sortable";

// preparar a capa (os items) para ser arrastada
function SortableCover({ item, children, organizing }) {
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition
    } = useSortable({
        // usa o id do item para identificá-lo e só permite arrastar qnd estiver organizando
        id: item.id,
        disabled: !organizing
    });

    // controla a movimentação e a animação da capa
    const style = {
        transform: CSS.Transform.toString(transform),
        transition
    };

    // guarda as funções necessárias para arrastar a capa
    const handleProps = {
        ...attributes,
        ...listeners
    };

    return (
        // conecta a capa ao sistema de organização
        <div ref={setNodeRef} style={style}>
            {/* entrega as funções de arrastar para o elemento filho */}
            {children(handleProps)}
        </div>
    );
}

export default SortableCover;