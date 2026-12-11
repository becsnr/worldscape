import { PointerSensor, TouchSensor, useSensor, useSensors } from "@dnd-kit/core";

// iniciar a movimentação de capas (itens)
function useDragSensors() {
    return useSensors(
        // exige um pequeno movimento do mouse para iniciar o arraste
        useSensor(PointerSensor, {
            activationConstraint: {
                distance: 5
            }
        }),
        // detecta o movimento com o dedo na tela
        useSensor(TouchSensor, {
            // espera um pouco antes de iniciar o arraste com o dedo
            activationConstraint: {
                delay: 200,
                tolerance: 5
            }
        })
    );
}

export default useDragSensors;