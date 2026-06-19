import { useState, useEffect } from "react"
import { DragDropContext } from "@hello-pangea/dnd"
import KanbanColumn from "./KanbanColumn"
import Button from "./ui/Button"
import { Plus } from "lucide-react"

import type { ColumnType, TaskType } from "../types"

const KanbanBoard = () => {
    const defaultColumns: ColumnType[] = [
        {
            id: "todo",
            title: "To Do",
            tasks: [
                {
                    id: "task-1",
                    content: "Design new landing page",
                    createdAt: new Date("2025-07-25T00:00:00"),
                },
                {
                    id: "task-2",
                    content: "Set up database schema",
                    createdAt: new Date("2025-07-25T00:00:00"),
                },
            ],
        },
        {
            id: "in-progress",
            title: "In Progress",
            tasks: [
                {
                    id: "task-3",
                    content: "Implement user authentication",
                    createdAt: new Date("2025-07-25T00:00:00"),
                },
            ],
        },
        {
            id: "done",
            title: "Done",
            tasks: [
                {
                    id: "task-4",
                    content: "Create project structure",
                    createdAt: new Date("2025-07-25T00:00:00"),
                },
            ],
        },
    ];

    const [columns, setColumns] = useState<ColumnType[]>(() => {
        const stored = localStorage.getItem("kanban-columns");

        if(stored) {
            try {
                const parsed = JSON.parse(stored)
                
                return parsed.map((col: ColumnType) => ({
                    ...col,
                    tasks: col.tasks.map((task: TaskType) => ({
                        ...task,
                        createdAt: new Date(task.createdAt),
                    }))
                }))

            } catch (err) {
                console.error("Failed to parse stored columns:", err);
            }
            return defaultColumns;
        }
        
        return defaultColumns;
    });

    useEffect(() => {
        localStorage.setItem("kanban-columns", JSON.stringify(columns))
    }, [columns])

    const addColumn = () => {
        setColumns([
            ...columns,
            { id: `column-${Date.now()}`, title: "New Column", tasks: [] },
        ]);
    };

    const deleteColumn = (columnId: string) => {
        setColumns(columns.filter((col) => col.id !== columnId));
    };

    // Update the title of a specific column
    const updateColumnTitle = (columnId: string, newTitle: string) => {
        setColumns(
            columns.map((col) =>
                col.id === columnId ? { ...col, title: newTitle } : col
            )
        );
    };

    const addTask = (columnId: string) => {
        const newTask = {
            id: `task-${Date.now()}`,
            content: "New Task",
            createdAt: new Date(),
        };
        setColumns(
            columns.map((col) =>
                col.id === columnId ? { ...col, tasks: [...col.tasks, newTask] } : col
            )
        );
    };

    // Update the content of a specific task
    const updateTask = (taskId: string, newContent: string) => {
        setColumns(
            columns.map((col) => ({
                ...col,
                tasks: col.tasks.map((task) =>
                    task.id === taskId ? { ...task, content: newContent } : task
                ),
            }))
        );
    };

    // Delete a task by ID
    const deleteTask = (taskId: string) => {
        setColumns(
            columns.map((col) => ({
                ...col,
                tasks: col.tasks.filter((task) => task.id !== taskId),
            }))
        );
    };

    // Handle logic when a task is dragged and dropped
    const handleDragEnd = (
        result: { 
            destination: { 
                droppableId: string, index: number } | null, 
                source: { droppableId: string, index: number } 
        }) => {
        // Destructure source and destination from the drag result object
        const { destination, source } = result;

        // Ignore the drop if there is no valid destination (e.g., dropped outside any droppable area)
        if (!destination) return;

        // Ignore the drop if the task was dropped back to the same location
        if (
            destination.droppableId === source.droppableId &&
            destination.index === source.index
        )
            return;

        // Find the column object for the source of the drag
        const sourceColumn = columns.find((col) => col.id === source.droppableId);

        // Find the column object for the destination of the drag
        const destColumn = columns.find((col) => col.id === destination.droppableId);

        // If either column is not found, do nothing
        if (!sourceColumn || !destColumn) return;

        // Create a shallow copy of the source column's tasks to avoid direct mutation
        const sourceTasks = [...sourceColumn.tasks];

        // Remove the task from the sourceTasks array using the index
        const [movedTask] = sourceTasks.splice(source.index, 1);

        // If the task is moved within the same column (reordering)
        if (sourceColumn === destColumn) {
            // Insert the task at the new position within the same task array
            sourceTasks.splice(destination.index, 0, movedTask);

            // Update the columns state with the modified column
            setColumns(
                columns.map((col) =>
                    col.id === sourceColumn.id ? { ...col, tasks: sourceTasks } : col
                )
            );
        } else {
            // If the task is moved to a different column

            // Create a shallow copy of the destination column's tasks
            const destTasks = [...destColumn.tasks];

            // Insert the moved task into the destination at the target index
            destTasks.splice(destination.index, 0, movedTask);

            // Update both the source and destination columns in the state
            setColumns(
                columns.map((col) => {
                    // update source column
                    if (col.id === sourceColumn.id) return { ...col, tasks: sourceTasks };
                    // update destination column
                    if (col.id === destColumn.id) return { ...col, tasks: destTasks };
                    // unchanged columns
                    return col;
                })
            );
        }
    }

    return (
        <div className="w-full min-h-screen flex items-center bg-gray-100 dark:bg-gray-900 transition-colors">
            <DragDropContext onDragEnd={handleDragEnd}>
                <div className="flex gap-6 overflow-x-auto pb-6 px-6 w-full thin-scrollbar">
                    {columns.map((column) => (
                        <KanbanColumn
                            key={column.id}
                            column={column}
                            onDeleteColumn={deleteColumn}
                            onAddTask={addTask}
                            onUpdateTitle={updateColumnTitle}
                            onUpdateTask={updateTask}
                            onDeleteTask={deleteTask}
                        />
                    ))}

                    {/* Add Column button at the end of the board */}
                    <div className="flex-shrink-0">
                        <Button
                            onClick={addColumn}
                            className="h-12 px-6 rounded-md bg-white/50 dark:bg-gray-700 dark:text-white hover:bg-white/80 dark:hover:bg-gray-600 border-dashed border-2 border-gray-300 dark:border-gray-500 hover:border-gray-400 transition-all duration-200"
                        >
                            <Plus className="w-5 h-5 mr-2" />
                            Add Column
                        </Button>
                    </div>
                </div>
            </DragDropContext>
        </div>
    )
}

export default KanbanBoard