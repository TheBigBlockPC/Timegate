import Timeline from '@mui/lab/Timeline';
import TimelineItem from '@mui/lab/TimelineItem';
import TimelineSeparator from '@mui/lab/TimelineSeparator';
import TimelineConnector from '@mui/lab/TimelineConnector';
import TimelineContent from '@mui/lab/TimelineContent';
import TimelineDot from '@mui/lab/TimelineDot';
import TimelineOppositeContent, {
  timelineOppositeContentClasses,
} from '@mui/lab/TimelineOppositeContent';
import LoginIcon from '@mui/icons-material/Login';
import LogoutIcon from '@mui/icons-material/Logout';
export function TimelineComponent({checkins}) {
  return (
    <Timeline>
      {checkins.map((row) => {
        let timestamp_obj = new Date(row.Timestamp)
        let timestamp_string = timestamp_obj.toLocaleString(undefined,{
            hour:"2-digit",
            minute:"2-digit"
        })
        return <TimelineItem>
        <TimelineOppositeContent color="textSecondary"
        sx={{
            color: 'text.secondary',
            m: 'auto 0',
          }}
        >
          {timestamp_string}
        </TimelineOppositeContent>
        <TimelineSeparator>
            <TimelineConnector />
            <TimelineDot color="primary">
                {row.Checkin ? <LoginIcon /> : <LogoutIcon />}
                
            </TimelineDot>
            <TimelineConnector />
        </TimelineSeparator>
        <TimelineContent
        sx={{
            m: 'auto 0',
          }}
        >{row.Checkin ? "Kommen" : "gehen"}</TimelineContent>
      </TimelineItem>
    })}
    </Timeline>
  );
}
