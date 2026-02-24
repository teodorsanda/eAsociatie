"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Meeting = exports.AttendanceType = exports.VoteType = exports.MeetingStatus = exports.MeetingType = void 0;
const sequelize_1 = require("sequelize");
const config_1 = require("../config");
var MeetingType;
(function (MeetingType) {
    MeetingType["ORDINARY"] = "ordinary";
    MeetingType["EXTRAORDINARY"] = "extraordinary";
    MeetingType["COMMITTEE"] = "committee";
})(MeetingType || (exports.MeetingType = MeetingType = {}));
var MeetingStatus;
(function (MeetingStatus) {
    MeetingStatus["SCHEDULED"] = "scheduled";
    MeetingStatus["IN_PROGRESS"] = "in_progress";
    MeetingStatus["COMPLETED"] = "completed";
    MeetingStatus["CANCELLED"] = "cancelled";
    MeetingStatus["POSTPONED"] = "postponed";
})(MeetingStatus || (exports.MeetingStatus = MeetingStatus = {}));
var VoteType;
(function (VoteType) {
    VoteType["SIMPLE_MAJORITY"] = "simple_majority";
    VoteType["TWO_THIRDS_MAJORITY"] = "two_thirds_majority";
    VoteType["UNANIMOUS"] = "unanimous";
})(VoteType || (exports.VoteType = VoteType = {}));
var AttendanceType;
(function (AttendanceType) {
    AttendanceType["IN_PERSON"] = "in_person";
    AttendanceType["PROXY"] = "proxy";
    AttendanceType["ONLINE"] = "online";
})(AttendanceType || (exports.AttendanceType = AttendanceType = {}));
class Meeting extends sequelize_1.Model {
    get isPast() {
        return new Date() > this.scheduledDate;
    }
    get agendaItems() {
        try {
            return JSON.parse(this.agenda);
        }
        catch {
            return [];
        }
    }
}
exports.Meeting = Meeting;
Meeting.init({
    id: {
        type: sequelize_1.DataTypes.UUID,
        defaultValue: sequelize_1.DataTypes.UUIDV4,
        primaryKey: true,
    },
    associationId: {
        type: sequelize_1.DataTypes.UUID,
        allowNull: false,
        field: 'association_id',
        references: {
            model: 'associations',
            key: 'id',
        },
    },
    createdById: {
        type: sequelize_1.DataTypes.UUID,
        allowNull: false,
        field: 'created_by_id',
        references: {
            model: 'users',
            key: 'id',
        },
    },
    title: {
        type: sequelize_1.DataTypes.STRING(500),
        allowNull: false,
    },
    type: {
        type: sequelize_1.DataTypes.ENUM(...Object.values(MeetingType)),
        allowNull: false,
    },
    status: {
        type: sequelize_1.DataTypes.ENUM(...Object.values(MeetingStatus)),
        allowNull: false,
        defaultValue: MeetingStatus.SCHEDULED,
    },
    scheduledDate: {
        type: sequelize_1.DataTypes.DATEONLY,
        allowNull: false,
        field: 'scheduled_date',
    },
    scheduledTime: {
        type: sequelize_1.DataTypes.STRING(10),
        allowNull: false,
        field: 'scheduled_time',
    },
    location: {
        type: sequelize_1.DataTypes.STRING(500),
        allowNull: false,
    },
    onlineMeetingUrl: {
        type: sequelize_1.DataTypes.STRING(500),
        allowNull: true,
        field: 'online_meeting_url',
    },
    agenda: {
        type: sequelize_1.DataTypes.JSONB,
        allowNull: false,
        defaultValue: [],
    },
    description: {
        type: sequelize_1.DataTypes.TEXT,
        allowNull: true,
    },
    documents: {
        type: sequelize_1.DataTypes.JSONB,
        allowNull: true,
        defaultValue: [],
        field: 'documents',
    },
    totalOwners: {
        type: sequelize_1.DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
        field: 'total_owners',
    },
    requiredQuorum: {
        type: sequelize_1.DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
        field: 'required_quorum',
    },
    presentOwners: {
        type: sequelize_1.DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
        field: 'present_owners',
    },
    quorumMet: {
        type: sequelize_1.DataTypes.BOOLEAN,
        defaultValue: false,
        field: 'quorum_met',
    },
    votingResults: {
        type: sequelize_1.DataTypes.JSONB,
        allowNull: true,
        field: 'voting_results',
    },
    minutes: {
        type: sequelize_1.DataTypes.TEXT,
        allowNull: true,
    },
    resolution: {
        type: sequelize_1.DataTypes.TEXT,
        allowNull: true,
    },
    publishedAt: {
        type: sequelize_1.DataTypes.DATE,
        allowNull: true,
        field: 'published_at',
    },
    startedAt: {
        type: sequelize_1.DataTypes.DATE,
        allowNull: true,
        field: 'started_at',
    },
    endedAt: {
        type: sequelize_1.DataTypes.DATE,
        allowNull: true,
        field: 'ended_at',
    },
}, {
    sequelize: config_1.sequelize,
    tableName: 'meetings',
    timestamps: true,
    underscored: true,
});
exports.default = Meeting;
//# sourceMappingURL=Meeting.js.map