const fs = require('fs');
const FILE_PATH = './tasks.json';

function loadTasks() {
    if (!fs.existsSync(FILE_PATH)) {
        return [];
    }
    const data = fs.readFileSync(FILE_PATH, 'utf8');
    return JSON.parse(data || '[]');
}

 function saveTasks(tasks) {
    fs.writeFileSync(FILE_PATH, JSON.stringify(tasks, null, 2));
}
const args = process.argv.slice(2);
const command = args[0];

switch (command) {
    case 'add':{
        const description = args[1];
        const tasks = loadTasks();
        let newtask = {
            id: tasks.length + 1,
            description: args[1],
            status: 'todo',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        }
        tasks.push(newtask);
        saveTasks(tasks);
        console.log(`successfully added : ${newtask.description}`)
        break;}
    case 'list':{
        const tasksList = loadTasks();
        if(tasksList.length===0){
            console.log("no tasks found");
            
            break;
        }
        tasksList.forEach(task => {
            console.log(`id = ${task.id} description = ${task.description} status = ${task.status}`)
        });
        break;}
        case 'update':{
        const updateId = parseInt(args[1]);
        const newDescription = args[2];
        let tasks = tasksToUpdate = loadTasks();
        task = tasksToUpdate.find(t => t.id === updateId);
        if (!tasks){console.log(`task with id ${updateId} not found`)
        break;}
        task.description = newDescription;
        task.updatedAt = new Date().toISOString();
        saveTasks(tasksToUpdate);
        console.log(`successfully updated  ${task.description}`);
        break;}
        case 'delete':{
            const deleteid = parseInt(args[1]);
            const tasks = tasksToDelete = loadTasks();
            const newtask = tasks.filter(task => task.id !== deleteid);
            if(newtask.length === tasks.length){
                console.log(`your id ${deleteid} does not exist `)
                break;
            }
            saveTasks(newtask);
            break;}
            case 'mark-in-progress':{
            const id = parseInt(args[1]);
            let tasks = updatingstatus = loadTasks();
            const task = updatingstatus.find(t => t.id === id);
            if (!task) {
            console.log(`Task with ID ${id} not found.`);
            break;}
            task.status = "in-progress";
            task.updatedAt = new Date().toISOString();
            saveTasks(updatingstatus); 
            break;}
            case 'mark-done': {
            const id = parseInt(args[1]);
            const tasks = loadTasks();
            const task = tasks.find(t => t.id === id);

            if (!task) {
                console.log(`Task with ID ${id} not found.`);
                break;
            }

            task.status = "mark-done";
            task.updatedAt = new Date().toISOString();

            saveTasks(tasks);
            console.log(`Task ${id} marked as in-progress.`);
            break;
        }
    default:
        console.log('أwrong action please write a right action');

}