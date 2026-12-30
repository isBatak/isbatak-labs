import { createGridCollection, GridList } from "@isbatak/react-ui/grid-list"
import { Image } from "@isbatak/react-ui/image"

const paintings = createGridCollection({
  columnCount: 3,
  items: [
    "Impression, Sunrise",
    "The Hay Wain",
    "The Ninth Wave",
    "The Great Wave",
    "Wheat Field with Cypresses",
    "Bouquet of Violets",
  ],
})

export function GridListGridLayoutDemo() {
  return (
    <GridList.Root collection={paintings} selectionMode="single" defaultValue={["The Hay Wain"]} maxW="md">
      <GridList.Label>Paintings</GridList.Label>
      <GridList.Content>
        <GridList.Item item="Impression, Sunrise">
          <GridList.Cell>
            <Image
              src="https://upload.wikimedia.org/wikipedia/commons/thumb/5/59/Monet_-_Impression%2C_Sunrise.jpg/330px-Monet_-_Impression%2C_Sunrise.jpg"
              alt=""
              aspectRatio="landscape"
              objectFit="cover"
              borderRadius="l1"
            />
            <GridList.ItemText>Impression, Sunrise</GridList.ItemText>
          </GridList.Cell>
        </GridList.Item>
        <GridList.Item item="The Hay Wain">
          <GridList.Cell>
            <Image
              src="https://upload.wikimedia.org/wikipedia/commons/thumb/5/5e/John_Constable_-_The_Hay_Wain_%281821%29.jpg/330px-John_Constable_-_The_Hay_Wain_%281821%29.jpg"
              alt=""
              aspectRatio="landscape"
              objectFit="cover"
              borderRadius="l1"
            />
            <GridList.ItemText>The Hay Wain</GridList.ItemText>
          </GridList.Cell>
        </GridList.Item>
        <GridList.Item item="The Ninth Wave">
          <GridList.Cell>
            <Image
              src="https://upload.wikimedia.org/wikipedia/commons/thumb/5/54/Aivazovsky%2C_Ivan_-_The_Ninth_Wave.jpg/330px-Aivazovsky%2C_Ivan_-_The_Ninth_Wave.jpg"
              alt=""
              aspectRatio="landscape"
              objectFit="cover"
              borderRadius="l1"
            />
            <GridList.ItemText>The Ninth Wave</GridList.ItemText>
          </GridList.Cell>
        </GridList.Item>
        <GridList.Item item="The Great Wave">
          <GridList.Cell>
            <Image
              src="https://upload.wikimedia.org/wikipedia/commons/thumb/a/a5/Tsunami_by_hokusai_19th_century.jpg/330px-Tsunami_by_hokusai_19th_century.jpg"
              alt=""
              aspectRatio="landscape"
              objectFit="cover"
              borderRadius="l1"
            />
            <GridList.ItemText>The Great Wave</GridList.ItemText>
          </GridList.Cell>
        </GridList.Item>
        <GridList.Item item="Wheat Field with Cypresses">
          <GridList.Cell>
            <Image
              src="https://upload.wikimedia.org/wikipedia/commons/thumb/1/15/Vincent_van_Gogh_-_Wheat_Field_with_Cypresses_%28National_Gallery_version%29.jpg/330px-Vincent_van_Gogh_-_Wheat_Field_with_Cypresses_%28National_Gallery_version%29.jpg"
              alt=""
              aspectRatio="landscape"
              objectFit="cover"
              borderRadius="l1"
            />
            <GridList.ItemText>Wheat Field with Cypresses</GridList.ItemText>
          </GridList.Cell>
        </GridList.Item>
        <GridList.Item item="Bouquet of Violets">
          <GridList.Cell>
            <Image
              src="https://upload.wikimedia.org/wikipedia/commons/thumb/2/2c/Edouard_Manet_-_Berthe_Morisot_With_a_Bouquet_of_Violets_-_Google_Art_Project.jpg/330px-Edouard_Manet_-_Berthe_Morisot_With_a_Bouquet_of_Violets_-_Google_Art_Project.jpg"
              alt=""
              aspectRatio="landscape"
              objectFit="cover"
              borderRadius="l1"
            />
            <GridList.ItemText>Bouquet of Violets</GridList.ItemText>
          </GridList.Cell>
        </GridList.Item>
      </GridList.Content>
    </GridList.Root>
  )
}
