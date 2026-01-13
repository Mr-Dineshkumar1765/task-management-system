import { Component, OnInit, AfterViewInit, OnDestroy, ViewChild, ElementRef, ChangeDetectorRef } from '@angular/core';
import { TaskService } from '../../services/task.service';
import { Task } from '../../models/task';
import { Subscription } from 'rxjs';
declare var $: any;

@Component({
  selector: 'app-task-list',
  templateUrl: './task-list.component.html'
})
export class TaskListComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('taskTable') taskTable!: ElementRef;
  
  tasks: Task[] = [];
  filteredTasks: Task[] = [];
  dataTable: any;
  private subscription: Subscription = new Subscription();

  filterName = '';
  filterType = '';
  filterCategory = '';

  constructor(
    private taskService: TaskService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadTasks();
    
    // Subscribe to task updates
    this.subscription.add(
      this.taskService.tasksUpdated$.subscribe(() => {
        this.loadTasks();
      })
    );
  }

  ngOnDestroy(): void {
    this.subscription.unsubscribe();
    if (this.dataTable) {
      this.dataTable.destroy();
    }
  }

  ngAfterViewInit(): void {
    setTimeout(() => {
      this.initializeDataTable();
    }, 0);
  }

  loadTasks() {
    this.tasks = this.taskService.getTasks();
    this.applyFilter();
  }

  applyFilter() {
    this.filteredTasks = this.tasks.filter(task =>
      task.taskName.toLowerCase().includes(this.filterName.toLowerCase()) &&
      (this.filterType ? task.taskType === this.filterType : true) &&
      (this.filterCategory ? task.taskCategory === this.filterCategory : true)
    );
    
    if (this.dataTable) {
      this.dataTable.destroy();
      this.dataTable = null;
    }
    
    setTimeout(() => {
      this.initializeDataTable();
    }, 0);
  }

  initializeDataTable() {
    if (!this.taskTable || !this.taskTable.nativeElement) return;
    
    if ($.fn.DataTable.isDataTable(this.taskTable.nativeElement)) {
      return;
    }
    
    this.dataTable = $(this.taskTable.nativeElement).DataTable({
      paging: true,
      pageLength: 10,
      lengthChange: true,
      searching: true,
      ordering: true,
      info: true,
      autoWidth: false,
      responsive: true,
      columnDefs: [
        { targets: 7, orderable: false, searchable: false } // Actions column
      ]
    });
  }

  formatDateTime(date: Date | string): string {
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

  formatDate(date: Date | string): string {
    if (!date) return 'N/A';
    const dateObj = typeof date === 'string' ? new Date(date) : date;
    if (isNaN(dateObj.getTime())) return 'N/A';
    
    return dateObj.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: '2-digit'
    });
  }

  formatTime(date: Date | string): string {
    if (!date) return 'N/A';
    const dateObj = typeof date === 'string' ? new Date(date) : date;
    if (isNaN(dateObj.getTime())) return 'N/A';
    
    return dateObj.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true
    });
  }

  editTask(task: Task) {
    this.taskService.setSelectedTask(task);
    // Scroll to form
    setTimeout(() => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }, 100);
  }

  deleteTask(id: number) {
    if (confirm('Are you sure you want to delete this task?')) {
      this.taskService.deleteTask(id);
      // loadTasks will be called automatically via subscription
    }
  }
}
