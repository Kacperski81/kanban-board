export type TaskType = {
    id: string,
    content: string,
    createdAt: Date,
}

export type ColumnType = {
    id: string,
    title: string,
    tasks: TaskType[],
}