"use client";
import { useState, useEffect } from "react";
import { authClient } from "@/lib/auth-client";
import api from "@/lib/api";
import { Task } from "@/types";
import { useRouter } from "next/navigation";
import { Trash2, CheckCircle, Circle, Edit2, X, Save } from "lucide-react";

export default function TasksPage() {
  const { data: session, isPending } = authClient.useSession();
  const [tasks, setTasks] = useState<Task[]>([]);
  
  // Create State
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [newTaskDesc, setNewTaskDesc] = useState("");
  
  // Edit State
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editDesc, setEditDesc] = useState("");

  const router = useRouter();

  useEffect(() => {
    // Debugging: Log session state
    console.log("Session state:", { session, isPending });
  }, [session, isPending]);

  const userId = session?.user?.id;

  const fetchTasks = async () => {
    if (!userId) return;
    try {
      console.log("Fetching tasks for user:", userId);
      const res = await api.get(`/api/${userId}/tasks`);
      // Sort tasks: Incomplete first, then by date desc
      const sorted = res.data.sort((a: Task, b: Task) => {
          if (a.completed === b.completed) {
              return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
          }
          return a.completed ? 1 : -1;
      });
      setTasks(sorted);
    } catch (err: any) {
      console.error("Fetch tasks error:", err);
      // Optional: set an error state to show in UI
      alert("Failed to fetch tasks: " + (err.response?.data?.detail || err.message));
    }
  };

  useEffect(() => {
    if (userId) {
      fetchTasks();
    }
  }, [userId]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim() || !userId) return;
    
    try {
      await api.post(`/api/${userId}/tasks`, {
        title: newTaskTitle,
        description: newTaskDesc,
      });
      setNewTaskTitle("");
      setNewTaskDesc("");
      fetchTasks();
    } catch (err) {
      console.error(err);
    }
  };

  const handleToggle = async (task: Task) => {
      if (!userId) return;
      try {
          await api.put(`/api/${userId}/tasks/${task.id}`, {
              completed: !task.completed
          });
          
          fetchTasks();
      } catch (err) {
          console.error(err);
      }
  };
  
  const startEdit = (task: Task) => {
      setEditingTaskId(task.id);
      setEditTitle(task.title);
      setEditDesc(task.description || "");
  };

  const cancelEdit = () => {
      setEditingTaskId(null);
      setEditTitle("");
      setEditDesc("");
  };

  const handleUpdate = async (id: string) => {
      if (!userId) return;
      try {
          await api.put(`/api/${userId}/tasks/${id}`, {
              title: editTitle,
              description: editDesc
          });
          setEditingTaskId(null);
          fetchTasks();
      } catch (err) {
          console.error(err);
      }
  };

  const handleDelete = async (id: string) => {
      if (!userId) return;
      if (!confirm("Are you sure you want to delete this task?")) return;
      try {
          await api.delete(`/api/${userId}/tasks/${id}`);
          fetchTasks();
      } catch (err) {
          console.error(err);
      }
  };

  if (isPending) return (
    <div className="flex min-h-screen items-center justify-center">
        <div className="text-xl text-black">Loading session...</div>
    </div>
  );
  
  if (!session) return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4">
          <div className="text-xl text-red-600">Not Authenticated</div>
          <p className="text-gray-600">Please log in to view your tasks.</p>
          <div className="flex gap-2">
            <button 
                onClick={() => router.push("/login")}
                className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
            >
                Go to Login
            </button>
            <button 
                onClick={async () => {
                    const res = await authClient.getSession();
                    console.log("Manual session check:", res);
                    if (res.data) {
                        alert("Session found! Reloading...");
                        window.location.reload();
                    } else {
                        alert("No session found. Error: " + (res.error?.message || "Unknown"));
                    }
                }}
                className="px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700"
            >
                Check Session
            </button>
          </div>
      </div>
  );

  return (
    <div className="p-8 max-w-4xl mx-auto min-h-screen">
      <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-gray-800">My Tasks</h1>
          <div className="text-sm text-gray-600">
              User: {session.user?.email}
          </div>
      </div>
      
      {/* Create Task Form */}
      <div className="bg-white p-6 rounded-lg shadow-md mb-8">
          <h2 className="text-xl font-semibold mb-4 text-gray-700">Add New Task</h2>
          <form onSubmit={handleCreate} className="space-y-4">
            <div>
                <input 
                type="text" 
                value={newTaskTitle}
                onChange={(e) => setNewTaskTitle(e.target.value)}
                placeholder="Task Title *"
                className="w-full p-3 border rounded shadow-sm focus:ring-2 focus:ring-blue-500 outline-none text-black"
                required
                />
            </div>
            <div>
                <textarea 
                value={newTaskDesc}
                onChange={(e) => setNewTaskDesc(e.target.value)}
                placeholder="Description (Optional)"
                className="w-full p-3 border rounded shadow-sm focus:ring-2 focus:ring-blue-500 outline-none text-black"
                rows={2}
                />
            </div>
            <button type="submit" className="px-6 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 font-semibold transition-colors">
              Create Task
            </button>
          </form>
      </div>

      {/* Task List */}
      <div className="space-y-4">
        {tasks.map((task) => (
          <div key={task.id} className={`p-4 bg-white rounded-lg shadow border-l-4 transition-all ${task.completed ? 'border-green-500 bg-gray-50' : 'border-blue-500'}`}>
             
             {editingTaskId === task.id ? (
                 // Edit Mode
                 <div className="space-y-3">
                     <input 
                        type="text" 
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        className="w-full p-2 border rounded text-black font-semibold"
                     />
                     <textarea 
                        value={editDesc}
                        onChange={(e) => setEditDesc(e.target.value)}
                        className="w-full p-2 border rounded text-black"
                        rows={2}
                     />
                     <div className="flex gap-2 justify-end">
                         <button onClick={cancelEdit} className="p-2 text-gray-600 hover:bg-gray-100 rounded flex items-center gap-1">
                             <X size={18} /> Cancel
                         </button>
                         <button onClick={() => handleUpdate(task.id)} className="p-2 text-blue-600 hover:bg-blue-50 rounded flex items-center gap-1">
                             <Save size={18} /> Save
                         </button>
                     </div>
                 </div>
             ) : (
                 // View Mode
                 <div className="flex items-start justify-between">
                    <div className="flex items-start gap-4 flex-1">
                        <button 
                            onClick={() => handleToggle(task)} 
                            className={`mt-1 transition-colors ${task.completed ? 'text-green-600 hover:text-green-700' : 'text-gray-400 hover:text-blue-500'}`}
                            title={task.completed ? "Mark as Incomplete" : "Mark as Complete"}
                        >
                            {task.completed ? <CheckCircle size={24} /> : <Circle size={24} />}
                        </button>
                        <div>
                            <h3 className={`font-semibold text-lg text-gray-800 ${task.completed ? 'line-through text-gray-500' : ''}`}>
                                {task.title}
                            </h3>
                            {task.description && (
                                <p className={`text-gray-600 mt-1 ${task.completed ? 'line-through text-gray-400' : ''}`}>
                                    {task.description}
                                </p>
                            )}
                            <p className="text-xs text-gray-400 mt-2">
                                {new Date(task.created_at).toLocaleDateString()} at {new Date(task.created_at).toLocaleTimeString()}
                            </p>
                        </div>
                    </div>
                    
                    <div className="flex items-center gap-2 ml-4">
                        <button 
                            onClick={() => startEdit(task)} 
                            className="p-2 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded transition-colors"
                            title="Edit"
                        >
                            <Edit2 size={18} />
                        </button>
                        <button 
                            onClick={() => handleDelete(task.id)} 
                            className="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
                            title="Delete"
                        >
                            <Trash2 size={18} />
                        </button>
                    </div>
                 </div>
             )}
          </div>
        ))}
        
        {tasks.length === 0 && (
            <div className="text-center py-10 text-gray-500 bg-white rounded-lg shadow-sm">
                <p>No tasks found. Add one above!</p>
            </div>
        )}
      </div>
    </div>
  );
}