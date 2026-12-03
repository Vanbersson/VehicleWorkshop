package com.concierge.apiconcierge.services.crm.manual;

import com.concierge.apiconcierge.dtos.crm.manual.CrmAttendanceManualCancelDto;
import com.concierge.apiconcierge.dtos.crm.manual.CrmAttendanceManualNewDto;
import com.concierge.apiconcierge.dtos.crm.manual.CrmAttendanceManualSummaryDto;
import com.concierge.apiconcierge.dtos.crm.manual.CrmAttendanceManualUpdateDto;
import com.concierge.apiconcierge.models.crm.manual.CrmAttendanceManual;

import java.util.List;

public interface ICrmAttendanceManualService {

    CrmAttendanceManual saveNew(CrmAttendanceManualNewDto m, String emailUser);

    CrmAttendanceManual saveUpdate(CrmAttendanceManualUpdateDto m, String emailUser);

    CrmAttendanceManual filterId(Integer id, String emailUser);

    List<CrmAttendanceManualSummaryDto> all(String emailUser);

    String cancel(CrmAttendanceManualCancelDto m, String emailUser);

}
