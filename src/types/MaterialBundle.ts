interface MaterialBundleItem {
  id: string;
  name: string;
  quantity: number;
  unit: string;
}

interface MaterialBundle {
  id: string;
  name: string;
  items: MaterialBundleItem[];
}

export type { MaterialBundleItem, MaterialBundle };