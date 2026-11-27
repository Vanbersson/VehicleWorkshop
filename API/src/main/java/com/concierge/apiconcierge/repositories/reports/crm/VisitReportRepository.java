package com.concierge.apiconcierge.repositories.reports.crm;

import com.concierge.apiconcierge.dtos.crm.visit.VisitfiltersReportDto;
import com.concierge.apiconcierge.models.crm.visit.CrmVisit;
import com.concierge.apiconcierge.models.vehicle.entry.VehicleEntry;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import jakarta.persistence.criteria.CriteriaBuilder;
import jakarta.persistence.criteria.CriteriaQuery;
import jakarta.persistence.criteria.Predicate;
import jakarta.persistence.criteria.Root;
import org.springframework.stereotype.Repository;

import java.util.ArrayList;
import java.util.List;

@Repository
public class VisitReportRepository {

    @PersistenceContext
    private EntityManager em;

    public List<CrmVisit> filterVisits(VisitfiltersReportDto data) {
        CriteriaBuilder cb = em.getCriteriaBuilder();
        CriteriaQuery<CrmVisit> cq = cb.createQuery(CrmVisit.class);
        Root<CrmVisit> visit = cq.from(CrmVisit.class);

        List<Predicate> predicates = new ArrayList<>();
        predicates.add(cb.equal(visit.get("companyId"), data.companyId()));
        predicates.add(cb.equal(visit.get("resaleId"), data.resaleId()));

        // Período da visita
        if (data.dateVisitStart() != null && data.dateVisitEnd() != null) {
            predicates.add(cb.greaterThanOrEqualTo(
                    visit.get("dateVisit"),
                    data.dateVisitStart()
            ));
            predicates.add(cb.lessThanOrEqualTo(
                    visit.get("dateVisit"),
                    data.dateVisitEnd()
            ));
        }
        if (data.id() != null && data.id() != 0)
            predicates.add(cb.equal(visit.get("id"), data.id()));
        if (data.clientId() != null && data.clientId() != 0)
            predicates.add(cb.equal(visit.get("clientId"), data.clientId()));
        if (!data.clientName().isBlank()) {
            predicates.add(cb.like(
                    cb.lower(visit.get("clientName")),
                    "%" + data.clientName().trim().toLowerCase() + "%"
            ));
        }
        if (data.salespersonId() != null && data.salespersonId() != 0)
            predicates.add(cb.equal(visit.get("salespersonId"), data.salespersonId()));
        if (data.status() != null)
            predicates.add(cb.equal(visit.get("status"), data.status()));

        cq.where(predicates.toArray(new Predicate[0]));
        return em.createQuery(cq).getResultList();
    }
}
