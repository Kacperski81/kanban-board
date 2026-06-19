import { useState, useRef, useEffect } from "react"
import { Draggable } from "@hello-pangea/dnd"
import KanbanTaskEditor from "./KanbanTaskEditor"
import KanbanTaskViewer from "./KanbanTaskViewer"
import type { TaskType } from "../types"

const KanbanTask = ({
  task,
  index,
  onUpdate,
  onDelete
}: {
  task: TaskType,
  index: number,
  onUpdate: (taskId: string, newContent: string) => void,
  onDelete: (taskId: string) => void,
}) => {
  const [isEditing, setIsEditing] = useState(false)
  const [tempContent, setTempContent] = useState(task.content)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  // Focus and scroll to the end of the textarea when editing starts
  useEffect(() => {
    if (isEditing && textareaRef.current) {
      const textarea = textareaRef.current;
      textarea.focus();
      textarea.setSelectionRange(
        textarea.value.length, textarea.value.length
      );
      textarea.scrollTop = textarea.scrollHeight;
    }
  }, [isEditing]);

  // Handle saving the updated content
  const handleSave = () => {
    onUpdate(task.id, tempContent);
    setIsEditing(false);
  };

  // Cancel editing and restore original content
  const handleCancel = () => {
    setTempContent(task.content);
    setIsEditing(false);
  };

  return (
    <Draggable draggableId={task.id} index={index}>
      {(provided, snapshot) => (
        <div
          ref={provided.innerRef}
          {...provided.draggableProps}
          {...provided.dragHandleProps}
          className={
            "group bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-lg p-2 shadow-sm hover:shadow-md transition-all duration-200"
            + `${snapshot.isDragging
              ? "rotate-3 shadow-lg ring-2 ring-blue-300 ring-opacity-50"
              : ""
            }`
          }
        >
          {/* Inner container to render task editor or task viewer */}
          <div className="relative">
            {/* If task is in edit mode, show the editor */}
            {isEditing ? (
              <KanbanTaskEditor
                taskId={task.id}
                tempContent={tempContent}
                setTempContent={setTempContent}
                onSave={handleSave}
                onCancel={handleCancel}
                textareaRef={textareaRef}
                onDelete={onDelete}
              />
            ) : (
              // Otherwise, show the viewer component
              <KanbanTaskViewer
                content={task.content}
                createdAt={task.createdAt}
                onEdit={() => setIsEditing(true)}
                onDelete={() => onDelete(task.id)}
              />
            )}
          </div>
          
        </div>
      )}
    </Draggable>
  )
}

export default KanbanTask