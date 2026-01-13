import { Component, OnInit } from '@angular/core';
import { TaskService } from '../../services/task.service';
import { Task } from '../../models/task';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class DashboardComponent implements OnInit {
  tasks: Task[] = [];
  totalTasks = 0;
  
  // Category statistics
  highTasks = 0;
  mediumTasks = 0;
  lowTasks = 0;
  
  // Type statistics
  frontEndTasks = 0;
  backEndTasks = 0;

  constructor(private taskService: TaskService) {}

  ngOnInit(): void {
    this.loadStatistics();
  }

  loadStatistics() {
    this.tasks = this.taskService.getTasks();
    this.totalTasks = this.tasks.length;
    
    // Count by category
    this.highTasks = this.tasks.filter(t => t.taskCategory === 'High').length;
    this.mediumTasks = this.tasks.filter(t => t.taskCategory === 'Medium').length;
    this.lowTasks = this.tasks.filter(t => t.taskCategory === 'Low').length;
    
    // Count by type
    this.frontEndTasks = this.tasks.filter(t => t.taskType === 'Front End').length;
    this.backEndTasks = this.tasks.filter(t => t.taskType === 'Back End').length;
  }
}
