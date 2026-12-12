import styles from "./FilterHeader.module.css"
import FilterButton from "./FilterButton";
import AddButton from "../buttons/AddButton";
import CardMenu from "../buttons/CardMenu";

function FilterHeader({ onAddClick, onStartSelecting, onStartOrganizing }) {
    return (
        <header className={styles.filterHeader}>
            <FilterButton />

            <div>
                <AddButton onClick={onAddClick} />
                
                <CardMenu 
                    isPage={true}
                    onStartSelecting={onStartSelecting}
                    onStartOrganizing={onStartOrganizing}
                />
            </div>
        </header>
    );
}

export default FilterHeader;