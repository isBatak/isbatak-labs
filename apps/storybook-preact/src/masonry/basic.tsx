import { masonry as masonryRecipe } from "@isbatak/storybook-shared/recipes"
import { formatLayout, masonryClasses as classes, type MasonryControls } from "@isbatak/storybook-shared"
import * as masonry from "@isbatak/zag-masonry"
import { useMasonry } from "./use-masonry"

const styles = masonryRecipe()

export interface BasicProps extends Partial<MasonryControls> {
  onLayoutChange?: (details: masonry.LayoutChangeDetails) => void
}

export function Basic(props: BasicProps) {
  const api = useMasonry(props)

  return (
    <main className={classes.story}>
      <div {...api.getRootProps()} className={styles.root}>
        <div {...api.getItemProps({ value: "1" })} className={styles.item}>
          <div className={classes.tile} style={{ height: "150px" }}>
            1
          </div>
        </div>
        <div {...api.getItemProps({ value: "2" })} className={styles.item}>
          <div className={classes.tile} style={{ height: "30px" }}>
            2
          </div>
        </div>
        <div {...api.getItemProps({ value: "3" })} className={styles.item}>
          <div className={classes.tile} style={{ height: "90px" }}>
            3
          </div>
        </div>
        <div {...api.getItemProps({ value: "4" })} className={styles.item}>
          <div className={classes.tile} style={{ height: "70px" }}>
            4
          </div>
        </div>
        <div {...api.getItemProps({ value: "5" })} className={styles.item}>
          <div className={classes.tile} style={{ height: "110px" }}>
            5
          </div>
        </div>
        <div {...api.getItemProps({ value: "6" })} className={styles.item}>
          <div className={classes.tile} style={{ height: "150px" }}>
            6
          </div>
        </div>
        <div {...api.getItemProps({ value: "7" })} className={styles.item}>
          <div className={classes.tile} style={{ height: "130px" }}>
            7
          </div>
        </div>
        <div {...api.getItemProps({ value: "8" })} className={styles.item}>
          <div className={classes.tile} style={{ height: "80px" }}>
            8
          </div>
        </div>
        <div {...api.getItemProps({ value: "9" })} className={styles.item}>
          <div className={classes.tile} style={{ height: "50px" }}>
            9
          </div>
        </div>
        <div {...api.getItemProps({ value: "10" })} className={styles.item}>
          <div className={classes.tile} style={{ height: "90px" }}>
            10
          </div>
        </div>
        <div {...api.getItemProps({ value: "11" })} className={styles.item}>
          <div className={classes.tile} style={{ height: "100px" }}>
            11
          </div>
        </div>
        <div {...api.getItemProps({ value: "12" })} className={styles.item}>
          <div className={classes.tile} style={{ height: "150px" }}>
            12
          </div>
        </div>
        <div {...api.getItemProps({ value: "13" })} className={styles.item}>
          <div className={classes.tile} style={{ height: "30px" }}>
            13
          </div>
        </div>
        <div {...api.getItemProps({ value: "14" })} className={styles.item}>
          <div className={classes.tile} style={{ height: "50px" }}>
            14
          </div>
        </div>
        <div {...api.getItemProps({ value: "15" })} className={styles.item}>
          <div className={classes.tile} style={{ height: "80px" }}>
            15
          </div>
        </div>
      </div>
      <output data-testid="layout">{formatLayout(api.columns)}</output>
    </main>
  )
}
