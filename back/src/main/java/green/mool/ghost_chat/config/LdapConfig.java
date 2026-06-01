package green.mool.ghost_chat.config;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.context.annotation.Configuration;

@Configuration
@ConfigurationProperties(prefix = "ldap")
public class LdapConfig {

    private String url;
    private String base;
    private String domain;
    private String bindDn;
    private String bindPass;

    public String getUrl() {
        return url;
    }

    public String getBase() {
        return base;
    }

    public String getDomain() {
        return domain;
    }

    public String getBindDn() {
        return bindDn;
    }

    public String getBindPass() {
        return bindPass;
    }

    public void setUrl(String url) {
        this.url = url;
    }

    public void setBase(String base) {
        this.base = base;
    }

    public void setDomain(String domain) {
        this.domain = domain;
    }

    public void setBindDn(String bindDn) {
        this.bindDn = bindDn;
    }

    public void setBindPass(String bindPass) {
        this.bindPass = bindPass;
    }
}