import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { Task } from '../models/task';

@Injectable({
  providedIn: 'root'
})
export class TaskService {
  private storageKey = 'TASKS_DATA';
  private tasks: Task[] = [];
  selectedTask: Task | null = null;
  
  // Observable for selected task changes
  private selectedTaskSubject = new BehaviorSubject<Task | null>(null);
  public selectedTask$ = this.selectedTaskSubject.asObservable();
  
  // Observable for task list updates
  private tasksUpdatedSubject = new BehaviorSubject<void>(undefined);
  public tasksUpdated$ = this.tasksUpdatedSubject.asObservable();

  constructor() {
    const data = localStorage.getItem(this.storageKey);
    if (data) {
      const parsedTasks = JSON.parse(data);
      // Convert date strings back to Date objects
      this.tasks = parsedTasks.map((task: any) => ({
        ...task,
        createdDate: task.createdDate ? new Date(task.createdDate) : new Date(),
        modifiedDate: task.modifiedDate ? new Date(task.modifiedDate) : new Date()
      }));
    } else {
      this.tasks = [
        {
          id: 1,
          taskName: 'Login Page',
          taskDescription: 'Create login UI',
          taskType: 'Front End',
          taskCategory: 'High',
          isActive: true,
          createdDate: new Date(),
          modifiedDate: new Date(),
          isDeleted: false
        }
      ];
      this.saveToStorage();
    }
  }

  private saveToStorage() {
    localStorage.setItem(this.storageKey, JSON.stringify(this.tasks));
    this.tasksUpdatedSubject.next();
  }

  getTasks(): Task[] {
    return this.tasks.filter(t => !t.isDeleted);
  }

  addTask(task: Task) {
    task.id = this.tasks.length > 0
      ? Math.max(...this.tasks.map(t => t.id)) + 1
      : 1;

    task.createdDate = new Date();
    task.modifiedDate = new Date();
    task.isDeleted = false;

    this.tasks.push(task);
    this.saveToStorage();
  }

  updateTask(task: Task) {
    const index = this.tasks.findIndex(t => t.id === task.id);
    if (index !== -1) {
      task.modifiedDate = new Date();
      // Preserve original createdDate
      task.createdDate = this.tasks[index].createdDate;
      this.tasks[index] = task;
      this.saveToStorage();
    }
  }

  deleteTask(id: number) {
    const task = this.tasks.find(t => t.id === id);
    if (task) {
      task.isDeleted = true;
      this.saveToStorage();
    }
  }

  setSelectedTask(task: Task) {
    this.selectedTask = { ...task };
    this.selectedTaskSubject.next(this.selectedTask);
  }

  clearSelectedTask() {
    this.selectedTask = null;
    this.selectedTaskSubject.next(null);
  }
}
