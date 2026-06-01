import { useState } from "react";
import { Smile } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

const EMOJI_CATEGORIES: { label: string; emojis: string[] }[] = [
  { label: "Смайлы", emojis: ["😀", "😂", "🤣", "😊", "😍", "🥰", "😎", "🤔", "😏", "😢", "😡", "🥳", "😴", "🤯", "🫡", "👻"] },
  { label: "Жесты", emojis: ["👍", "👎", "👋", "🤝", "🙏", "💪", "✌️", "🤙", "👏", "🫶", "🤞", "✋"] },
  { label: "Объекты", emojis: ["🔒", "🛡️", "⚡", "🔥", "💡", "📎", "📁", "📊", "🖥️", "🔧", "⚙️", "🗝️"] },
  { label: "Символы", emojis: ["✅", "❌", "⚠️", "🚨", "🔴", "🟢", "🔵", "⭐", "💯", "❗", "❓", "🏁"] },
];

interface EmojiPickerProps {
  onSelect: (emoji: string) => void;
}

const EmojiPicker = ({ onSelect }: EmojiPickerProps) => {
  const [open, setOpen] = useState(false);

  const handleSelect = (emoji: string) => {
    onSelect(emoji);
    setOpen(false);
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          className="flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors flex-shrink-0"
        >
          <Smile className="h-4 w-4" />
        </button>
      </PopoverTrigger>
      <PopoverContent className="w-72 p-2" side="top" align="start">
        <div className="space-y-2 max-h-64 overflow-y-auto">
          {EMOJI_CATEGORIES.map((cat) => (
            <div key={cat.label}>
              <p className="text-xs font-medium text-muted-foreground mb-1 px-1">{cat.label}</p>
              <div className="grid grid-cols-8 gap-0.5">
                {cat.emojis.map((emoji) => (
                  <button
                    key={emoji}
                    type="button"
                    onClick={() => handleSelect(emoji)}
                    className="flex h-8 w-8 items-center justify-center rounded-md hover:bg-secondary transition-colors text-base"
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
};

export default EmojiPicker;
