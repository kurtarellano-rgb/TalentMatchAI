
package TalentMatchAI.bootstrap;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import java.util.stream.Collectors;

import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;

import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;

import org.springframework.context.annotation.Profile;

import org.springframework.core.env.Environment;

import org.springframework.stereotype.Component;

@Component
@Profile("local & !live")
@ConditionalOnProperty(
    name = "app.bootstrap.admin.enabled",
    havingValue = "true",
    matchIfMissing = false
)
public class AdminBootstrapRunner
        implements ApplicationRunner {

    private static final Logger logger =
        LoggerFactory.getLogger(
            AdminBootstrapRunner.class
        );

    private final AdminBootstrapService
        adminBootstrapService;

    private final Environment environment;


    public AdminBootstrapRunner(
        AdminBootstrapService adminBootstrapService,
        Environment environment
    ) {

        this.adminBootstrapService =
            adminBootstrapService;

        this.environment = environment;
    }


    // ==========================================
    // EXECUTE ADMINISTRATOR BOOTSTRAP
    // ==========================================

    @Override
    public void run(
        ApplicationArguments args
    ) {

        String firstName = environment.getProperty(
            "BOOTSTRAP_ADMIN_FIRST_NAME"
        );

        String lastName = environment.getProperty(
            "BOOTSTRAP_ADMIN_LAST_NAME"
        );

        String email = environment.getProperty(
            "BOOTSTRAP_ADMIN_EMAIL"
        );

        String password = environment.getProperty(
            "BOOTSTRAP_ADMIN_PASSWORD"
        );


        boolean created =
            adminBootstrapService.initializeAdministrator(

                firstName,

                lastName,

                email,

                password
            );


        if (created) {

            logger.info(
                "Initial administrator created successfully"
            );

        } else {

            logger.info(
                "Administrator bootstrap skipped: "
                + "user accounts already exist"
            );
        }
    }
}
