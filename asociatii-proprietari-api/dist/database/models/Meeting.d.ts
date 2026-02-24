import { Model, Optional } from 'sequelize';
export declare enum MeetingType {
    ORDINARY = "ordinary",// Adunare Generala Ordinaria
    EXTRAORDINARY = "extraordinary",// Adunare Generala Extraordinara
    COMMITTEE = "committee"
}
export declare enum MeetingStatus {
    SCHEDULED = "scheduled",
    IN_PROGRESS = "in_progress",
    COMPLETED = "completed",
    CANCELLED = "cancelled",
    POSTPONED = "postponed"
}
export declare enum VoteType {
    SIMPLE_MAJORITY = "simple_majority",// Majoritate simpla (50% + 1)
    TWO_THIRDS_MAJORITY = "two_thirds_majority",// Majoritate de 2/3
    UNANIMOUS = "unanimous"
}
export declare enum AttendanceType {
    IN_PERSON = "in_person",
    PROXY = "proxy",
    ONLINE = "online"
}
interface MeetingAttributes {
    id: string;
    associationId: string;
    createdById: string;
    title: string;
    type: MeetingType;
    status: MeetingStatus;
    scheduledDate: Date;
    scheduledTime: string;
    location: string;
    onlineMeetingUrl?: string;
    agenda: string;
    description?: string;
    documents: string;
    totalOwners: number;
    requiredQuorum: number;
    presentOwners: number;
    quorumMet: boolean;
    votingResults?: string;
    minutes?: string;
    resolution?: string;
    publishedAt?: Date;
    startedAt?: Date;
    endedAt?: Date;
    createdAt?: Date;
    updatedAt?: Date;
}
interface MeetingCreationAttributes extends Optional<MeetingAttributes, 'id' | 'status' | 'documents' | 'totalOwners' | 'requiredQuorum' | 'presentOwners' | 'quorumMet' | 'votingResults' | 'minutes' | 'resolution' | 'publishedAt' | 'startedAt' | 'endedAt'> {
}
export declare class Meeting extends Model<MeetingAttributes, MeetingCreationAttributes> implements MeetingAttributes {
    id: string;
    associationId: string;
    createdById: string;
    title: string;
    type: MeetingType;
    status: MeetingStatus;
    scheduledDate: Date;
    scheduledTime: string;
    location: string;
    onlineMeetingUrl?: string;
    agenda: string;
    description?: string;
    documents: string;
    totalOwners: number;
    requiredQuorum: number;
    presentOwners: number;
    quorumMet: boolean;
    votingResults?: string;
    minutes?: string;
    resolution?: string;
    publishedAt?: Date;
    startedAt?: Date;
    endedAt?: Date;
    readonly createdAt: Date;
    readonly updatedAt: Date;
    get isPast(): boolean;
    get agendaItems(): any[];
}
export default Meeting;
//# sourceMappingURL=Meeting.d.ts.map