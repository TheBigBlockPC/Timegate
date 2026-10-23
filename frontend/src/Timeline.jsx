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

export function TimelineIcon({children}){
  return <TimelineSeparator>
      <TimelineConnector />
      <TimelineDot color="primary">
          {children}
      </TimelineDot>
      <TimelineConnector />
  </TimelineSeparator>
}

export function TimelineContentLeft({children}){
  return <TimelineOppositeContent color="textSecondary"
  sx={{
      color: 'text.secondary',
      m: 'auto 0',
    }}
  >
    {children}
  </TimelineOppositeContent>
}

export function TimelineContentRight({children}){
  return <TimelineContent
  sx={{
      m: 'auto 0',
    }}
  >
    {children}
  </TimelineContent>
}

export function TimelineComponent({content}){
  return (
    <Timeline>
      {content.map((row) => 
        <TimelineItem>
          <TimelineContentLeft>
            {row.left}
          </TimelineContentLeft>
          <TimelineIcon>
            {row.icon}
          </TimelineIcon>
          <TimelineContentRight>
            {row.right}
          </TimelineContentRight>
        </TimelineItem>
      )}
    </Timeline>
  )
}

export function CheckinTimelineComponent({checkins}) {
  return (
    <TimelineComponent  content={
      checkins.map((row) => {
        let timestamp_obj = new Date(row.Timestamp)
        let timestamp_string = timestamp_obj.toLocaleString(undefined,{
            hour:"2-digit",
            minute:"2-digit"
        })
        return {
          left: timestamp_string,
          icon: row.Checkin ? <LoginIcon /> : <LogoutIcon />,
          right: row.Checkin ? "Kommen" : "gehen"
        }
      })
    }/>
  )
}
