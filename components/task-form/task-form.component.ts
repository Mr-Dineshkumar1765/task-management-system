import { Component, OnInit, OnDestroy } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { TaskService } from '../../services/task.service';
import { Task } from '../../models/task';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-task-form',
  templateUrl: './task-form.component.html'
})
export class TaskFormComponent implements OnInit, OnDestroy {
  taskForm!: FormGroup;
  isEditMode = false;
  private subscription: Subscription = new Subscription();

  constructor(
    private fb: FormBuilder,
    private taskService: TaskService
  ) {}

  ngOnInit(): void {
    this.createForm();
    this.loadEditData();
    
    // Subscribe to selected task changes
    this.subscription.add(
      this.taskService.selectedTask$.subscribe(task => {
        if (task) {
          this.isEditMode = true;
          this.taskForm.patchValue(task);
        } else {
          this.resetForm();
        }
      })
    );
  }

  ngOnDestroy(): void {
    this.subscription.unsubscribe();
  }

  createForm() {
    this.taskForm = this.fb.group({
      id: [0],
      taskName: ['', Validators.required],
      taskDescription: ['', Validators.required],
      taskType: ['Front End', Validators.required],
      taskCategory: ['Medium', Validators.required],
      isActive: [true]
    });
  }

  loadEditData() {
    if (this.taskService.selectedTask) {
      this.isEditMode = true;
      this.taskForm.patchValue(this.taskService.selectedTask);
    }
  }

  saveTask() {
    if (this.taskForm.invalid) {
      this.taskForm.markAllAsTouched();
      return;
    }

    const formValue = this.taskForm.value;

    const task: Task = {
      ...formValue,
      createdDate: this.isEditMode && this.taskService.selectedTask
        ? this.taskService.selectedTask.createdDate
        : new Date(),
      modifiedDate: new Date(),
      isDeleted: false
    };

    if (this.isEditMode) {
      this.taskService.updateTask(task);
    } else {
      this.taskService.addTask(task);
    }

    this.taskService.clearSelectedTask();
    this.resetForm();
    
    // Reload tasks in parent component if needed
    // This will be handled by the task-list component
  }

  cancelEdit() {
    this.taskService.clearSelectedTask();
    this.resetForm();
  }

  resetForm() {
    this.taskForm.reset({
      id: 0,
      taskType: 'Front End',
      taskCategory: 'Medium',
      isActive: true
    });
    this.isEditMode = false;
  }

  formatDateTime(date: Date | string | undefined | null): string {
    if (!date) return 'N/A';
    const dateObj = typeof date === 'string' ? new Date(date) : date;
    if (isNaN(dateObj.getTime())) return 'N/A';
    
    return dateObj.toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true
    });
  }

  getSelectedTask() {
    return this.taskService.selectedTask;
  }

  getCreatedDate(): Date | string | null {
    return this.taskService.selectedTask?.createdDate || null;
  }

  getModifiedDate(): Date | string | null {
    return this.taskService.selectedTask?.modifiedDate || null;
  }

  // easy access for validation
  get f() {
    return this.taskForm.controls;
  }
}
