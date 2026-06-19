import Button from "./ui/Button"
import { Trash2 } from "lucide-react"

const KanbanTaskEditor = ({
  taskId,             // ID of the task being edited
  tempContent,        // Temporary content being edited
  setTempContent,     // Setter to update temporary content
  onSave,             // Function to call when saving the task
  onCancel,           // Function to call when cancelling edit
  textareaRef,        // Ref to access and control the textarea DOM
  onDelete,           // Function to delete the task
}: {
  taskId: string,
  tempContent: string,
  setTempContent: (newContent: string) => void,
  onSave: () => void,
  onCancel: () => void,
  textareaRef: React.RefObject<HTMLTextAreaElement | null>,
  onDelete: (taskId: string) => void,
}) => {
  // Handle key events inside the textarea
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && e.ctrlKey) onSave();   // Ctrl+Enter saves the task
    else if (e.key === "Escape") onCancel();        // Esc cancels the edit
  };
  return (
    <div className="space-y-2">
      <textarea
        ref={textareaRef}
        value={tempContent}
        onChange={(e) => setTempContent(e.target.value)}
        autoFocus
        onKeyDown={handleKeyDown}
        onBlur={onSave}  // Save when the textarea loses focus
        className={
          "w-full resize-none min-h-[70px] rounded-md " +
          "border border-blue-200 dark:border-blue-500 " +
          "px-3 py-2 text-sm " +
          "bg-white dark:bg-gray-800 " +
          "text-gray-800 dark:text-gray-100 " +
          "focus:outline-none focus:ring-2 focus:ring-blue-400 " +
          "thin-scrollbar"
        }
      />
      {/* Instructional text and delete button */}
      <p className="text-xs text-gray-500 dark:text-gray-400">
        Press Ctrl+Enter to save, Esc to cancel.{" "}

        {/* Delete button positioned inline */}
        <Button
          onClick={() => onDelete(taskId)}
          className="p-1 h-6 w-6 rounded-full text-red-600 hover:text-red-700 hover:bg-pink-100 dark:text-gray-300 dark:hover:text-white dark:hover:bg-gray-600  translate-y-[2px]"
        >
          {/* Trash icon inside the button */}
          <Trash2 className="w-4 h-4" />
        </Button>
      </p>
    </div>
  )
}

export default KanbanTaskEditor