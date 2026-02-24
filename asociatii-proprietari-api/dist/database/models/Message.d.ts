import { Model, Optional } from 'sequelize';
export declare enum MessageType {
    DIRECT = "direct",// Mesaj direct
    BROADCAST = "broadcast",// Mesaj broadcast
    SYSTEM = "system"
}
export declare enum MessageStatus {
    UNREAD = "unread",
    READ = "read",
    ARCHIVED = "archived",
    DELETED = "deleted"
}
interface MessageAttributes {
    id: string;
    associationId: string;
    senderId: string;
    recipientId?: string;
    type: MessageType;
    subject?: string;
    content: string;
    status: MessageStatus;
    parentId?: string;
    threadId?: string;
    attachments: string;
    readAt?: Date;
    createdAt?: Date;
    updatedAt?: Date;
}
interface MessageCreationAttributes extends Optional<MessageAttributes, 'id' | 'recipientId' | 'subject' | 'attachments' | 'parentId' | 'threadId' | 'readAt'> {
}
export declare class Message extends Model<MessageAttributes, MessageCreationAttributes> implements MessageAttributes {
    id: string;
    associationId: string;
    senderId: string;
    recipientId?: string;
    type: MessageType;
    subject?: string;
    content: string;
    status: MessageStatus;
    parentId?: string;
    threadId?: string;
    attachments: string;
    readAt?: Date;
    readonly createdAt: Date;
    readonly updatedAt: Date;
    get attachmentList(): string[];
    get isUnread(): boolean;
}
export default Message;
//# sourceMappingURL=Message.d.ts.map