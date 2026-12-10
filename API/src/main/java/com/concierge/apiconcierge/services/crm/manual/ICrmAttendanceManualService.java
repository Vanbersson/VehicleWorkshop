package com.concierge.apiconcierge.services.crm.manual;

import com.concierge.apiconcierge.dtos.crm.manual.CrmAttendanceManualCancelDto;
import com.concierge.apiconcierge.dtos.crm.manual.CrmAttendanceManualNewDto;
import com.concierge.apiconcierge.dtos.crm.manual.CrmAttendanceManualSummaryDto;
import com.concierge.apiconcierge.dtos.crm.manual.CrmAttendanceManualUpdateDto;
import com.concierge.apiconcierge.models.crm.manual.CrmAttendanceManual;
import com.concierge.apiconcierge.models.user.User;

import java.util.List;

public interface ICrmAttendanceManualService {

    CrmAttendanceManual saveNew(CrmAttendanceManualNewDto m, User userAuth);

    CrmAttendanceManual saveUpdate(CrmAttendanceManualUpdateDto m, User userAuth);

    CrmAttendanceManual filterId(Integer id, User userAuth);

    List<CrmAttendanceManualSummaryDto> all(User userAuth);

    String cancel(CrmAttendanceManualCancelDto m, User userAuth);

}
