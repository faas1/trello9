import type { Block } from "@shared/schema";

export interface BlockType {
  type: string;
  label: string;
  description: string;
  icon: string;
  defaultContent: any;
  category: "basic" | "media" | "advanced" | "database";
}

export const blockTypes: BlockType[] = [
  // Basic blocks
  {
    type: "text",
    label: "Text",
    description: "Comece a escrever com texto simples",
    icon: "📄",
    defaultContent: { text: "" },
    category: "basic",
  },
  {
    type: "heading",
    label: "Heading 1",
    description: "Cabeçalho de seção grande",
    icon: "H1",
    defaultContent: { text: "", level: 1 },
    category: "basic",
  },
  {
    type: "heading",
    label: "Heading 2",
    description: "Cabeçalho de seção médio",
    icon: "H2",
    defaultContent: { text: "", level: 2 },
    category: "basic",
  },
  {
    type: "heading",
    label: "Heading 3",
    description: "Cabeçalho de seção pequeno",
    icon: "H3",
    defaultContent: { text: "", level: 3 },
    category: "basic",
  },
  {
    type: "bulleted_list",
    label: "Bulleted list",
    description: "Criar uma lista com marcadores",
    icon: "•",
    defaultContent: { items: [""] },
    category: "basic",
  },
  {
    type: "numbered_list",
    label: "Numbered list",
    description: "Criar uma lista numerada",
    icon: "1.",
    defaultContent: { items: [""] },
    category: "basic",
  },
  {
    type: "todo",
    label: "To-do list",
    description: "Rastrear tarefas com uma lista de afazeres",
    icon: "☑",
    defaultContent: { items: [{ text: "", checked: false }] },
    category: "basic",
  },
  {
    type: "toggle",
    label: "Toggle list",
    description: "Lista expansível",
    icon: "▶",
    defaultContent: { title: "", content: "", expanded: false },
    category: "basic",
  },

  // Media blocks
  {
    type: "quote",
    label: "Quote",
    description: "Capturar uma citação",
    icon: "💬",
    defaultContent: { text: "" },
    category: "basic",
  },
  {
    type: "callout",
    label: "Callout",
    description: "Destacar o texto",
    icon: "💡",
    defaultContent: { text: "", emoji: "💡", background: "blue" },
    category: "basic",
  },
  {
    type: "code",
    label: "Code",
    description: "Capturar um trecho de código",
    icon: "💻",
    defaultContent: { text: "", language: "javascript" },
    category: "basic",
  },
  {
    type: "divider",
    label: "Divider",
    description: "Dividir visualmente os blocos",
    icon: "---",
    defaultContent: {},
    category: "basic",
  },

  // Advanced blocks
  {
    type: "database",
    label: "Database - Inline",
    description: "Criar uma base de dados dentro desta página",
    icon: "🗃",
    defaultContent: { properties: {}, view: "table", inline: true },
    category: "database",
  },
  {
    type: "equation",
    label: "Math equation",
    description: "Exibir uma equação matemática",
    icon: "∑",
    defaultContent: { latex: "" },
    category: "advanced",
  },
];

export function getBlockType(type: string): BlockType | undefined {
  return blockTypes.find(bt => bt.type === type);
}

export function getBlocksByCategory(category: string): BlockType[] {
  return blockTypes.filter(bt => bt.category === category);
}

export function createDefaultBlock(type: string, position: number): Omit<Block, "id" | "pageId" | "createdBy" | "createdAt" | "updatedAt"> {
  const blockType = getBlockType(type);
  if (!blockType) {
    throw new Error(`Unknown block type: ${type}`);
  }

  return {
    type: type as any,
    content: blockType.defaultContent,
    position,
    parentBlockId: null,
  };
}

export function isTextBlock(block: Block): boolean {
  return ["text", "heading", "quote"].includes(block.type);
}

export function isListBlock(block: Block): boolean {
  return ["bulleted_list", "numbered_list", "todo"].includes(block.type);
}

export function isMediaBlock(block: Block): boolean {
  return ["image", "video", "file", "bookmark"].includes(block.type);
}

export function canHaveChildren(block: Block): boolean {
  return ["toggle", "page"].includes(block.type);
}

export function validateBlockContent(type: string, content: any): boolean {
  const blockType = getBlockType(type);
  if (!blockType) return false;

  switch (type) {
    case "text":
    case "quote":
      return typeof content?.text === "string";
    
    case "heading":
      return typeof content?.text === "string" && 
             typeof content?.level === "number" && 
             content.level >= 1 && content.level <= 3;
    
    case "bulleted_list":
    case "numbered_list":
      return Array.isArray(content?.items) && 
             content.items.every((item: any) => typeof item === "string");
    
    case "todo":
      return Array.isArray(content?.items) && 
             content.items.every((item: any) => 
               typeof item?.text === "string" && typeof item?.checked === "boolean"
             );
    
    case "callout":
      return typeof content?.text === "string" && 
             typeof content?.emoji === "string" && 
             typeof content?.background === "string";
    
    case "code":
      return typeof content?.text === "string" && 
             typeof content?.language === "string";
    
    case "divider":
      return content === null || typeof content === "object";
    
    case "database":
      return typeof content?.properties === "object" && 
             typeof content?.view === "string";
    
    default:
      return true;
  }
}

export function getBlockPlaceholder(type: string): string {
  switch (type) {
    case "text":
      return "Type '/' for commands";
    case "heading":
      return "Heading";
    case "quote":
      return "Empty quote";
    case "callout":
      return "Callout";
    case "code":
      return "Type your code here...";
    case "bulleted_list":
    case "numbered_list":
      return "List item";
    case "todo":
      return "To-do";
    default:
      return "Type something...";
  }
}
