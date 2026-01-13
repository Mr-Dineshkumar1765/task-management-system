export interface Task {
    id: number;
  taskName: string;
  taskDescription: string;
  taskType: 'Front End' | 'Back End';
  taskCategory: 'High' | 'Medium' | 'Low';
  isActive: boolean;
  createdDate: Date;
  modifiedDate: Date;
  isDeleted: boolean;
}

