package com.concierge.apiconcierge.repositories.clientcompany;

import com.concierge.apiconcierge.models.clientcompany.ClientCompany;
import com.concierge.apiconcierge.models.clientcompany.FisJur;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface IClientCompanyRepository extends JpaRepository<ClientCompany, Integer> {

    @Query(value = "SELECT * FROM `tb_client_company` WHERE fisjur=?1 AND fantasia like %?2%", nativeQuery = true)
    List<ClientCompany> filterFantasia(FisJur fisjur, String fantasia);

    @Query(value = "SELECT * FROM `tb_client_company` WHERE fisjur=?1 AND name like %?2%", nativeQuery = true)
    List<ClientCompany> filterName(FisJur fisjur, String name);

    @Query(value = "SELECT * FROM `tb_client_company` WHERE cnpj=?1", nativeQuery = true)
   Optional<ClientCompany>  filterCNPJ(String cnpj);

    @Query(value = "SELECT * FROM `tb_client_company` WHERE cpf=?1", nativeQuery = true)
    Optional<ClientCompany>  filterCPF(String cpf);


}
