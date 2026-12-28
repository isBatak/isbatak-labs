import { css, cx } from "styled-system/css"
import { masonry as masonryRecipe } from "styled-system/recipes"
import * as masonry from "@isbatak/zag-masonry"
import { normalizeProps } from "@zag-js/preact"
import { useEffect, useId, useRef, useState } from "preact/hooks"

const styles = masonryRecipe()

const classes = {
  root: css({ gap: { base: "2", sm: "4", md: "6" } }),
  tile: css({
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    color: "fg.muted",
    textStyle: "sm",
  }),
}

export function MasonrySpacing() {
  const id = useId()
  const [controller] = useState(() => masonry.createMasonry())
  const [layout, setLayout] = useState<masonry.Layout | null>(null)
  const masonryProps: masonry.Props = { id, columns: 3 }
  const latestProps = useRef(masonryProps)
  latestProps.current = masonryProps

  useEffect(() => controller.mount(() => latestProps.current, setLayout), [controller])

  const api = controller.connect(masonryProps, layout, normalizeProps)

  return (
    <div {...api.getRootProps()} className={cx(styles.root, classes.root)}>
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
        <div className={classes.tile} style={{ height: "90px" }}>
          5
        </div>
      </div>
      <div {...api.getItemProps({ value: "6" })} className={styles.item}>
        <div className={classes.tile} style={{ height: "100px" }}>
          6
        </div>
      </div>
      <div {...api.getItemProps({ value: "7" })} className={styles.item}>
        <div className={classes.tile} style={{ height: "150px" }}>
          7
        </div>
      </div>
      <div {...api.getItemProps({ value: "8" })} className={styles.item}>
        <div className={classes.tile} style={{ height: "30px" }}>
          8
        </div>
      </div>
      <div {...api.getItemProps({ value: "9" })} className={styles.item}>
        <div className={classes.tile} style={{ height: "50px" }}>
          9
        </div>
      </div>
      <div {...api.getItemProps({ value: "10" })} className={styles.item}>
        <div className={classes.tile} style={{ height: "80px" }}>
          10
        </div>
      </div>
    </div>
  )
}
