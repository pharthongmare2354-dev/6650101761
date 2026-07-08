import { ProofNote, UserProfile, UserRole, NoteStatus } from '../types';

// Broadcaster for real-time synchronization between tabs/iframes
const SYNC_CHANNEL_NAME = 'proof_note_realtime_sync';
let broadcastChannel: BroadcastChannel | null = null;

try {
  if (typeof window !== 'undefined' && 'BroadcastChannel' in window) {
    broadcastChannel = new BroadcastChannel(SYNC_CHANNEL_NAME);
  }
} catch (e) {
  console.warn('BroadcastChannel not supported or blocked in this environment', e);
}

// Initial default preconfigured users
const DEFAULT_USERS: UserProfile[] = [
  {
    id: 'user_delivery_1',
    name: 'นายสมศักดิ์ ขยันส่ง (Somsak K.)',
    email: 'delivery@proofnote.local',
    role: UserRole.DELIVERY_STAFF,
  },
  {
    id: 'user_warehouse_1',
    name: 'คลังสินค้าฝั่งเหนือ (WH-North Staff)',
    email: 'warehouse@proofnote.local',
    role: UserRole.WAREHOUSE_STAFF,
  },
  {
    id: 'user_manager_1',
    name: 'คุณสุชาดา (Suchada Manager)',
    email: 'manager@proofnote.local',
    role: UserRole.MANAGER,
  }
];

// Preconfigured destinations/recipients
export const PREDEFINED_RECIPIENTS = [
  { id: 'loc_1', nameTH: 'คลังสินค้าฝั่งเหนือ (WH-North)', nameEN: 'North Warehouse (WH-North)' },
  { id: 'loc_2', nameTH: 'คลังสินค้าฝั่งใต้ (WH-South)', nameEN: 'South Warehouse (WH-South)' },
  { id: 'loc_3', nameTH: 'คลังสินค้าฝั่งตะวันออก (WH-East)', nameEN: 'East Warehouse (WH-East)' },
  { id: 'loc_4', nameTH: 'คลังสินค้าฝั่งตะวันตก (WH-West)', nameEN: 'West Warehouse (WH-West)' },
  { id: 'loc_5', nameTH: 'แผนกรับพัสดุ สำนักงานใหญ่ ชั้น 3', nameEN: 'Reception, HQ 3rd Floor' },
];

// Initial mock notes to seed the application
const SEED_NOTES: ProofNote[] = [
  {
    id: 'NOTE-98421',
    senderId: 'user_delivery_1',
    senderName: 'นายสมศักดิ์ ขยันส่ง (Somsak K.)',
    receiverId: 'loc_1',
    receiverName: 'คลังสินค้าฝั่งเหนือ (WH-North)',
    noteDetail: 'กล่องเหล็กอะไหล่เครื่องจักร เบอร์ M-409 (น้ำหนัก 15 กิโลกรัม)',
    status: NoteStatus.PENDING,
    createdAt: new Date(Date.now() - 15 * 60 * 1000).toISOString(), // 15 mins ago
    acknowledgedAt: null,
    acknowledgedById: null,
    acknowledgedByName: null,
  },
  {
    id: 'NOTE-98420',
    senderId: 'user_delivery_1',
    senderName: 'นายสมศักดิ์ ขยันส่ง (Somsak K.)',
    receiverId: 'loc_3',
    receiverName: 'คลังสินค้าฝั่งตะวันออก (WH-East)',
    noteDetail: 'ซองเอกสารสัญญาจัดซื้อสีน้ำตาล ด่วนที่สุด ถึงคุณประวิตร',
    status: NoteStatus.PENDING,
    createdAt: new Date(Date.now() - 40 * 60 * 1000).toISOString(), // 40 mins ago
    acknowledgedAt: null,
    acknowledgedById: null,
    acknowledgedByName: null,
  },
  {
    id: 'NOTE-98418',
    senderId: 'user_delivery_2',
    senderName: 'นายชัยเดช เร่งจัดส่ง (Chaidech R.)',
    receiverId: 'loc_2',
    receiverName: 'คลังสินค้าฝั่งใต้ (WH-South)',
    noteDetail: 'กล่องลังโฟมแช่เย็น บรรจุยาเวชภัณฑ์ทางการแพทย์ หมายเลข 02',
    status: NoteStatus.ACKNOWLEDGED,
    createdAt: new Date(Date.now() - 3 * 3600 * 1000).toISOString(), // 3 hours ago
    acknowledgedAt: new Date(Date.now() - 2.8 * 3600 * 1000).toISOString(),
    acknowledgedById: 'user_warehouse_1',
    acknowledgedByName: 'เจ้าหน้าที่คลังฝั่งใต้ (WH-South Staff)',
  },
  {
    id: 'NOTE-98415',
    senderId: 'user_delivery_3',
    senderName: 'นายนพดล ขับขี่ดี (Noppadon K.)',
    receiverId: 'loc_5',
    receiverName: 'แผนกรับพัสดุ สำนักงานใหญ่ ชั้น 3',
    noteDetail: 'เครื่องคอมพิวเตอร์โน้ตบุ๊กใหม่สำหรับฝ่ายบุคคล จำนวน 5 เครื่อง',
    status: NoteStatus.ACKNOWLEDGED,
    createdAt: new Date(Date.now() - 6 * 3600 * 1000).toISOString(), // 6 hours ago
    acknowledgedAt: new Date(Date.now() - 5.9 * 3600 * 1000).toISOString(),
    acknowledgedById: 'user_warehouse_2',
    acknowledgedByName: 'คุณวรรณา (พนักงานต้อนรับ HQ)',
  }
];

export const dbService = {
  // Initialize and check/seed local storage
  init() {
    if (typeof window === 'undefined') return;

    if (!localStorage.getItem('pnm_users_db')) {
      localStorage.setItem('pnm_users_db', JSON.stringify(DEFAULT_USERS));
    }
    if (!localStorage.getItem('pnm_notes_db')) {
      localStorage.setItem('pnm_notes_db', JSON.stringify(SEED_NOTES));
    }
  },

  // Get all registered users from mock DB
  getUsers(): UserProfile[] {
    if (typeof window === 'undefined') return DEFAULT_USERS;
    const usersStr = localStorage.getItem('pnm_users_db');
    return usersStr ? JSON.parse(usersStr) : DEFAULT_USERS;
  },

  // Register a new user
  registerUser(user: UserProfile) {
    if (typeof window === 'undefined') return;
    const users = this.getUsers();
    
    // Check if user already exists
    if (users.some(u => u.email.toLowerCase() === user.email.toLowerCase())) {
      throw new Error('USER_EXISTS');
    }

    users.push(user);
    localStorage.setItem('pnm_users_db', JSON.stringify(users));
  },

  // Retrieve all notes
  getNotes(): ProofNote[] {
    if (typeof window === 'undefined') return SEED_NOTES;
    const notesStr = localStorage.getItem('pnm_notes_db');
    if (!notesStr) {
      this.init();
      return SEED_NOTES;
    }
    const notes: ProofNote[] = JSON.parse(notesStr);
    // Sort so pending items appear first or sorting by creation date descending
    return notes.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  },

  // Add a new Proof Note
  createNote(sender: { id: string; name: string }, recipientId: string, noteDetail: string): ProofNote {
    const matchedRecipient = PREDEFINED_RECIPIENTS.find(r => r.id === recipientId);
    const receiverName = matchedRecipient ? matchedRecipient.nameTH : recipientId;

    const newNote: ProofNote = {
      id: `NOTE-${Math.floor(10000 + Math.random() * 90000)}`,
      senderId: sender.id,
      senderName: sender.name,
      receiverId: recipientId,
      receiverName: receiverName,
      noteDetail: noteDetail.trim(),
      status: NoteStatus.PENDING,
      createdAt: new Date().toISOString(),
      acknowledgedAt: null,
      acknowledgedById: null,
      acknowledgedByName: null,
    };

    const notes = this.getNotes();
    notes.push(newNote);
    localStorage.setItem('pnm_notes_db', JSON.stringify(notes));

    // Notify other tabs
    this.broadcastChange();
    return newNote;
  },

  // Acknowledge receipt of a package
  acknowledgeNote(noteId: string, ackUser: { id: string; name: string }): ProofNote {
    const notes = this.getNotes();
    const index = notes.findIndex(n => n.id === noteId);
    if (index === -1) {
      throw new Error('NOTE_NOT_FOUND');
    }

    // Update note state
    notes[index] = {
      ...notes[index],
      status: NoteStatus.ACKNOWLEDGED,
      acknowledgedAt: new Date().toISOString(),
      acknowledgedById: ackUser.id,
      acknowledgedByName: ackUser.name,
    };

    localStorage.setItem('pnm_notes_db', JSON.stringify(notes));

    // Notify other tabs
    this.broadcastChange();
    return notes[index];
  },

  // Trigger sync broadcast
  broadcastChange() {
    if (broadcastChannel) {
      try {
        broadcastChannel.postMessage({ type: 'DATABASE_UPDATED', timestamp: Date.now() });
      } catch (err) {
        console.warn('Failed to broadcast database update event', err);
      }
    }
    // Also trigger custom event for current window
    window.dispatchEvent(new CustomEvent('pnm_db_updated'));
  },

  // Register listener for database updates
  subscribeToUpdates(callback: () => void): () => void {
    const handleEvent = () => callback();
    
    window.addEventListener('pnm_db_updated', handleEvent);
    
    const handleStorage = (event: StorageEvent) => {
      if (event.key === 'pnm_notes_db') {
        callback();
      }
    };
    window.addEventListener('storage', handleStorage);

    let channelListener: ((ev: MessageEvent) => void) | null = null;
    if (broadcastChannel) {
      channelListener = (event) => {
        if (event.data?.type === 'DATABASE_UPDATED') {
          callback();
        }
      };
      broadcastChannel.addEventListener('message', channelListener);
    }

    // Unsubscribe helper
    return () => {
      window.removeEventListener('pnm_db_updated', handleEvent);
      window.removeEventListener('storage', handleStorage);
      if (broadcastChannel && channelListener) {
        broadcastChannel.removeEventListener('message', channelListener);
      }
    };
  }
};
