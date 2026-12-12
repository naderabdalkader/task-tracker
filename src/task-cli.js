const fs = require("fs");
const path = require("path");
const TASKS_FILE = path.join(__dirname, "tasks.json");
function readTasks() {
  if (!fs.existsSync(TASKS_FILE)) return [];
  const file = fs.readFileSync(TASKS_FILE, "utf8");
  if (!file.trim()) return [];
  return JSON.parse(file);
}
//فك process.argv لمتغيرين rest , command
let [command, ...rest] = process.argv.slice(2);

let description = rest.join(" ");

//انشاء class لوضع شكل البيانات القادمة
const tasks = readTasks();
const lastTask = tasks.at(-1);
const newId = lastTask ? lastTask.id + 1 : 1;
class CreateTask {
  constructor(id, name, status, created_at, updated_at) {
    this.id = id;
    this.name = name;
    this.status = status;
    this.created_at = created_at;
    this.updated_at = updated_at;
  }
}
let date = new Date().toISOString();
switch (command) {
  case "add": {
    const newTask = new CreateTask(newId, description, "todo", date, date);
    tasks.push(newTask);
    fs.writeFileSync(TASKS_FILE, JSON.stringify(tasks, null, 2));
    console.log("Task Created Succefully");
    break;
  }
  case "list": {
    const wanted = rest[0];
    if (tasks.length === 0) console.log("NoTasks");
    for (const task of tasks) {
      if(!wanted || task.status === wanted) {console.log(task.name,task.status)};
    }
    break;
  }
  case "update":{
    let idname = Number(rest[0]);
    if(!idname) throw new Error('invalid id');
    const task = tasks.find((task)=>{return task.id === idname})
    if(!task) {throw new Error('invalid id')}
    if(rest[1] === "name") task.name = rest[2]
    if(rest[1] === "status") task.status = rest[2]
    task.updated_at = date
    fs.writeFileSync(TASKS_FILE,JSON.stringify(tasks,null,2))
    console.log('task updated');
    break;
  }
  case "delete":{
    idname = Number(rest[0]);
    const task = tasks.find((t) => t.id === idname )
    if(!task) throw new Error('invalid id')
    const removed = tasks.filter((r) => r.id !== idname)
    fs.writeFileSync(TASKS_FILE,JSON.stringify(removed,null,2))
    console.log('task deleted');
    break;
  }
  case "mark-in-progress":{
    let idname = Number(rest[0]);
    if(!idname) throw new Error('invalid id');
    const task = tasks.find((task)=>{return task.id === idname})
    if(!task) {throw new Error('invalid id')}
    task.status = "in-progress"
    task.updated_at = date
    fs.writeFileSync(TASKS_FILE,JSON.stringify(tasks,null,2))
    console.log('task updated');
    break;
  }
}
